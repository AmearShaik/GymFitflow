import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AuditService } from '@/audit/audit.service';
import { PaginationQueryDto } from '@/common/dto/pagination.dto';
import { PrismaService } from '@/database/prisma.service';
import { UpdateCurrentTenantDto } from './dto/tenants.dto';

@Injectable()
export class TenantsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async getCurrentTenant(tenantId: string) {
    const tenant = await this.prisma.tenant.findFirst({
      where: { id: tenantId, deletedAt: null },
      include: {
        settings: true,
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
    });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }
    return tenant;
  }

  async updateCurrentTenant(
    tenantId: string,
    dto: UpdateCurrentTenantDto,
    actorId: string,
  ) {
    await this.getCurrentTenant(tenantId);

    const updated = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.update({
        where: { id: tenantId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
          ...(dto.currency !== undefined ? { currency: dto.currency.trim() } : {}),
          ...(dto.timezone !== undefined ? { timezone: dto.timezone.trim() } : {}),
        },
      });

      const settingsUpdate: Prisma.TenantSettingsUpdateInput = {
        ...(dto.allowMultiBranchAccess !== undefined
          ? { allowMultiBranchAccess: dto.allowMultiBranchAccess }
          : {}),
        ...(dto.qrTokenTtlSeconds !== undefined
          ? { qrTokenTtlSeconds: dto.qrTokenTtlSeconds }
          : {}),
        ...(dto.gracePeriodDays !== undefined
          ? { gracePeriodDays: dto.gracePeriodDays }
          : {}),
        ...(dto.freezeMaxDaysPerYear !== undefined
          ? { freezeMaxDaysPerYear: dto.freezeMaxDaysPerYear }
          : {}),
        ...(dto.taxPercentage !== undefined
          ? { taxPercentage: dto.taxPercentage.toFixed(2) }
          : {}),
        ...(dto.brandingConfig !== undefined
          ? { brandingConfig: dto.brandingConfig as Prisma.InputJsonValue }
          : {}),
      };

      const settings = await tx.tenantSettings.upsert({
        where: { tenantId },
        update: settingsUpdate,
        create: {
          tenantId,
          allowMultiBranchAccess: dto.allowMultiBranchAccess ?? true,
          qrTokenTtlSeconds: dto.qrTokenTtlSeconds ?? 60,
          gracePeriodDays: dto.gracePeriodDays ?? 5,
          freezeMaxDaysPerYear: dto.freezeMaxDaysPerYear ?? 30,
          taxPercentage:
            dto.taxPercentage !== undefined ? dto.taxPercentage.toFixed(2) : '0.00',
          brandingConfig: (dto.brandingConfig ?? {}) as Prisma.InputJsonValue,
        },
      });

      return { ...tenant, settings };
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'tenant.settings_updated',
      entityType: 'Tenant',
      entityId: tenantId,
    });

    return updated;
  }

  async listTenantAuditLogs(tenantId: string, query: PaginationQueryDto) {
    return this.audit.listLogs(tenantId, query);
  }
}
