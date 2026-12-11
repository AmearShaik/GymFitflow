import { Injectable, NotFoundException } from '@nestjs/common';
import { MemberSubscriptionStatus, Prisma } from '@prisma/client';
import { AuditService } from '@/audit/audit.service';
import { PrismaService } from '@/database/prisma.service';
import {
  CreateMembershipPlanDto,
  UpdateMembershipPlanDto,
} from './dto/membership-plans.dto';

@Injectable()
export class MembershipPlansService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listPlans(tenantId: string, includeInactive = false) {
    const plans = await this.prisma.membershipPlan.findMany({
      where: {
        tenantId,
        deletedAt: null,
        ...(includeInactive ? {} : { isActive: true }),
      },
      orderBy: [{ isPopular: 'desc' }, { price: 'asc' }],
      include: {
        _count: {
          select: {
            subscriptions: {
              where: { status: MemberSubscriptionStatus.ACTIVE },
            },
          },
        },
      },
    });

    return plans.map((p) => ({
      ...p,
      activeSubscribers: p._count.subscriptions,
    }));
  }

  async createPlan(tenantId: string, dto: CreateMembershipPlanDto, actorId: string) {
    const plan = await this.prisma.membershipPlan.create({
      data: {
        tenantId,
        name: dto.name.trim(),
        category: dto.category.trim(),
        durationDays: dto.durationDays,
        price: dto.price.toFixed(2),
        benefits: (dto.benefits ?? []) as Prisma.InputJsonValue,
        allowMultiBranch: dto.allowMultiBranch ?? true,
        isPopular: dto.isPopular ?? false,
      },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'membership_plan.created',
      entityType: 'MembershipPlan',
      entityId: plan.id,
      metadata: { name: plan.name, price: plan.price.toString() },
    });

    return plan;
  }

  async updatePlan(
    tenantId: string,
    id: string,
    dto: UpdateMembershipPlanDto,
    actorId: string,
  ) {
    const existing = await this.prisma.membershipPlan.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Membership plan not found');
    }

    const updated = await this.prisma.membershipPlan.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
        ...(dto.category !== undefined ? { category: dto.category.trim() } : {}),
        ...(dto.durationDays !== undefined ? { durationDays: dto.durationDays } : {}),
        ...(dto.price !== undefined ? { price: dto.price.toFixed(2) } : {}),
        ...(dto.benefits !== undefined
          ? { benefits: dto.benefits as Prisma.InputJsonValue }
          : {}),
        ...(dto.allowMultiBranch !== undefined
          ? { allowMultiBranch: dto.allowMultiBranch }
          : {}),
        ...(dto.isPopular !== undefined ? { isPopular: dto.isPopular } : {}),
        ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
      },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'membership_plan.updated',
      entityType: 'MembershipPlan',
      entityId: id,
    });

    return updated;
  }

  async deletePlan(tenantId: string, id: string, actorId: string) {
    const existing = await this.prisma.membershipPlan.findFirst({
      where: { id, tenantId, deletedAt: null },
    });
    if (!existing) {
      throw new NotFoundException('Membership plan not found');
    }

    await this.prisma.membershipPlan.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'membership_plan.deleted',
      entityType: 'MembershipPlan',
      entityId: id,
    });

    return { deleted: true, id };
  }
}
