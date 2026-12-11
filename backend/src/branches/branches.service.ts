import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { AttendanceStatus, BranchStatus, MembershipStatus, Prisma } from '@prisma/client';
import { AuditService } from '@/audit/audit.service';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';

@Injectable()
export class BranchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listBranches(ctx: TenantRequestContext) {
    const tenantId = ctx.tenantId!;
    const where: Prisma.BranchWhereInput = {
      tenantId,
      deletedAt: null,
      ...(ctx.scopedBranchIds ? { id: { in: ctx.scopedBranchIds } } : {}),
    };

    const branches = await this.prisma.branch.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: { settings: true },
    });

    const branchIds = branches.map((b) => b.id);
    if (branchIds.length === 0) {
      return [];
    }

    const [occupancyCounts, memberCounts] = await Promise.all([
      this.prisma.attendanceLog.groupBy({
        by: ['branchId'],
        where: {
          tenantId,
          branchId: { in: branchIds },
          status: AttendanceStatus.CHECKED_IN,
        },
        _count: { _all: true },
      }),
      this.prisma.member.groupBy({
        by: ['homeBranchId'],
        where: {
          tenantId,
          homeBranchId: { in: branchIds },
          deletedAt: null,
          status: { in: [MembershipStatus.ACTIVE, MembershipStatus.EXPIRING] },
        },
        _count: { _all: true },
      }),
    ]);

    const occupancyMap = new Map(occupancyCounts.map((o) => [o.branchId, o._count._all]));
    const memberMap = new Map(memberCounts.map((m) => [m.homeBranchId, m._count._all]));

    return branches.map((b) => ({
      ...b,
      currentOccupancy: occupancyMap.get(b.id) ?? 0,
      activeMembersCount: memberMap.get(b.id) ?? 0,
    }));
  }

  async getBranch(ctx: TenantRequestContext, branchId: string) {
    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(branchId)) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    const branch = await this.prisma.branch.findFirst({
      where: { id: branchId, tenantId: ctx.tenantId!, deletedAt: null },
      include: { settings: true },
    });
    if (!branch) {
      throw new NotFoundException('Branch not found');
    }

    const [currentOccupancy, activeMembersCount] = await Promise.all([
      this.prisma.attendanceLog.count({
        where: {
          tenantId: ctx.tenantId!,
          branchId,
          status: AttendanceStatus.CHECKED_IN,
        },
      }),
      this.prisma.member.count({
        where: {
          tenantId: ctx.tenantId!,
          homeBranchId: branchId,
          deletedAt: null,
          status: { in: [MembershipStatus.ACTIVE, MembershipStatus.EXPIRING] },
        },
      }),
    ]);

    return {
      ...branch,
      currentOccupancy,
      activeMembersCount,
    };
  }

  async createBranch(tenantId: string, dto: CreateBranchDto, actorId: string) {
    const code = dto.code.trim().toUpperCase();

    const [existingCount, latestSub, duplicate] = await Promise.all([
      this.prisma.branch.count({ where: { tenantId, deletedAt: null } }),
      this.prisma.tenantSubscription.findFirst({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        include: { saasPlan: true },
      }),
      this.prisma.branch.findFirst({
        where: { tenantId, code, deletedAt: null },
      }),
    ]);

    if (duplicate) {
      throw new ConflictException(`Branch code ${code} already exists for this tenant`);
    }

    const maxBranches = latestSub?.saasPlan.maxBranches ?? 1;
    if (existingCount >= maxBranches) {
      throw new ForbiddenException(
        `Current SaaS plan allows up to ${maxBranches} branch(es). Upgrade your plan to add more.`,
      );
    }

    const branch = await this.prisma.branch.create({
      data: {
        tenantId,
        code,
        name: dto.name.trim(),
        city: dto.city.trim(),
        address: dto.address?.trim() ?? null,
        phone: dto.phone?.trim() ?? null,
        maxCapacity: dto.maxCapacity ?? 150,
        settings: {
          create: {
            tenantId,
            gateIntegration: dto.gateIntegration ?? false,
            autoCheckoutMins: dto.autoCheckoutMins ?? 180,
            openingHours: (dto.openingHours ?? {}) as Prisma.InputJsonValue,
          },
        },
      },
      include: { settings: true },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'branch.created',
      entityType: 'Branch',
      entityId: branch.id,
      metadata: { code: branch.code, name: branch.name },
    });

    return branch;
  }

  async updateBranch(
    tenantId: string,
    branchId: string,
    dto: UpdateBranchDto,
    actorId: string,
  ) {
    const existing = await this.prisma.branch.findFirst({
      where: { id: branchId, tenantId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Branch not found');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const branch = await tx.branch.update({
        where: { id: branchId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.city !== undefined ? { city: dto.city.trim() } : {}),
          ...(dto.address !== undefined ? { address: dto.address.trim() } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
          ...(dto.maxCapacity !== undefined ? { maxCapacity: dto.maxCapacity } : {}),
          ...(dto.status !== undefined ? { status: dto.status } : {}),
        },
      });

      const settings = await tx.branchSettings.upsert({
        where: { branchId },
        update: {
          ...(dto.gateIntegration !== undefined
            ? { gateIntegration: dto.gateIntegration }
            : {}),
          ...(dto.autoCheckoutMins !== undefined
            ? { autoCheckoutMins: dto.autoCheckoutMins }
            : {}),
          ...(dto.openingHours !== undefined
            ? { openingHours: dto.openingHours as Prisma.InputJsonValue }
            : {}),
        },
        create: {
          tenantId,
          branchId,
          gateIntegration: dto.gateIntegration ?? false,
          autoCheckoutMins: dto.autoCheckoutMins ?? 180,
          openingHours: (dto.openingHours ?? {}) as Prisma.InputJsonValue,
        },
      });

      return { ...branch, settings };
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'branch.updated',
      entityType: 'Branch',
      entityId: branchId,
    });

    return updated;
  }

  async deleteBranch(tenantId: string, branchId: string, actorId: string) {
    const branches = await this.prisma.branch.findMany({
      where: { tenantId, deletedAt: null },
      select: { id: true },
    });

    if (!branches.some((b) => b.id === branchId)) {
      throw new NotFoundException('Branch not found');
    }

    if (branches.length <= 1) {
      throw new BadRequestException('Cannot delete the only remaining active branch');
    }

    await this.prisma.branch.update({
      where: { id: branchId },
      data: { deletedAt: new Date(), status: BranchStatus.INACTIVE },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'branch.deleted',
      entityType: 'Branch',
      entityId: branchId,
    });

    return { deleted: true, id: branchId };
  }
}
