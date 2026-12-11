import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, SubscriptionStatus, TenantStatus } from '@prisma/client';
import { AuditService } from '@/audit/audit.service';
import { buildPaginationMeta, PaginationQueryDto } from '@/common/dto/pagination.dto';
import { PrismaService } from '@/database/prisma.service';
import {
  CreateSaasPlanDto,
  ListTenantsQueryDto,
  UpdateSaasPlanDto,
  UpdateTenantStatusDto,
} from './dto/platform.dto';

@Injectable()
export class PlatformService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listPublicPlans() {
    return this.prisma.saasPlan.findMany({
      where: { isActive: true },
      orderBy: { monthlyPrice: 'asc' },
    });
  }

  async createPlan(dto: CreateSaasPlanDto, actorId: string) {
    const code = dto.code.trim().toUpperCase();
    const existing = await this.prisma.saasPlan.findUnique({ where: { code } });
    if (existing) {
      throw new ConflictException(`SaaS plan with code ${code} already exists`);
    }

    const plan = await this.prisma.saasPlan.create({
      data: {
        code,
        name: dto.name.trim(),
        tagline: dto.tagline?.trim() ?? null,
        monthlyPrice: dto.monthlyPrice.toFixed(2),
        yearlyPrice: dto.yearlyPrice.toFixed(2),
        maxBranches: dto.maxBranches,
        maxMembers: dto.maxMembers,
        features: (dto.features ?? []) as Prisma.InputJsonValue,
      },
    });

    await this.audit.log({
      actorId,
      action: 'platform.plan_created',
      entityType: 'SaasPlan',
      entityId: plan.id,
      metadata: { code: plan.code },
    });

    return plan;
  }

  async updatePlan(id: string, dto: UpdateSaasPlanDto, actorId: string) {
    const existing = await this.prisma.saasPlan.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException('SaaS plan not found');
    }

    const updated = await this.prisma.saasPlan.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.tagline !== undefined ? { tagline: dto.tagline.trim() } : {}),
        ...(dto.monthlyPrice !== undefined
          ? { monthlyPrice: dto.monthlyPrice.toFixed(2) }
          : {}),
        ...(dto.yearlyPrice !== undefined
          ? { yearlyPrice: dto.yearlyPrice.toFixed(2) }
          : {}),
        ...(dto.maxBranches !== undefined ? { maxBranches: dto.maxBranches } : {}),
        ...(dto.maxMembers !== undefined ? { maxMembers: dto.maxMembers } : {}),
        ...(dto.features !== undefined
          ? { features: dto.features as Prisma.InputJsonValue }
          : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    await this.audit.log({
      actorId,
      action: 'platform.plan_updated',
      entityType: 'SaasPlan',
      entityId: updated.id,
      metadata: { code: updated.code },
    });

    return updated;
  }

  async listTenants(query: ListTenantsQueryDto) {
    const where: Prisma.TenantWhereInput = { deletedAt: null };
    if (query.status) {
      where.status = query.status;
    }
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { slug: { contains: query.search, mode: 'insensitive' } },
        { ownerEmail: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.tenant.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          subscriptions: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: { saasPlan: true },
          },
          _count: {
            select: {
              branches: { where: { deletedAt: null } },
              members: { where: { deletedAt: null } },
            },
          },
        },
      }),
      this.prisma.tenant.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getTenant(id: string) {
    const tenant = await this.prisma.tenant.findFirst({
      where: { id, deletedAt: null },
      include: {
        settings: true,
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          include: { saasPlan: true },
        },
        branches: { where: { deletedAt: null } },
        _count: {
          select: { members: { where: { deletedAt: null } } },
        },
      },
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  async updateTenantStatus(id: string, dto: UpdateTenantStatusDto, actorId: string) {
    const tenant = await this.prisma.tenant.findFirst({
      where: { id, deletedAt: null },
    });
    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    const updated = await this.prisma.tenant.update({
      where: { id },
      data: { status: dto.status },
    });

    await this.audit.log({
      tenantId: id,
      actorId,
      action: 'platform.tenant_status_updated',
      entityType: 'Tenant',
      entityId: id,
      metadata: { previousStatus: tenant.status, newStatus: dto.status },
    });

    return updated;
  }

  async getOverview() {
    const [
      totalTenants,
      activeTenants,
      trialTenants,
      totalBranches,
      totalMembers,
      activeSubscriptions,
      recentAuditLogs,
    ] = await Promise.all([
      this.prisma.tenant.count({ where: { deletedAt: null } }),
      this.prisma.tenant.count({ where: { deletedAt: null, status: TenantStatus.ACTIVE } }),
      this.prisma.tenant.count({ where: { deletedAt: null, status: TenantStatus.TRIAL } }),
      this.prisma.branch.count({ where: { deletedAt: null } }),
      this.prisma.member.count({ where: { deletedAt: null } }),
      this.prisma.tenantSubscription.findMany({
        where: { status: SubscriptionStatus.ACTIVE },
        include: { saasPlan: { select: { monthlyPrice: true } } },
      }),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          actor: { select: { id: true, fullName: true, email: true } },
          tenant: { select: { id: true, name: true } },
        },
      }),
    ]);

    const estimatedMrr = activeSubscriptions.reduce(
      (sum, sub) => sum + Number(sub.saasPlan.monthlyPrice),
      0,
    );

    return {
      totalTenants,
      activeTenants,
      trialTenants,
      totalBranches,
      totalMembers,
      estimatedMrr: Number(estimatedMrr.toFixed(2)),
      recentAuditLogs,
    };
  }

  async listAuditLogs(query: PaginationQueryDto) {
    return this.audit.listLogs(null, query);
  }
}
