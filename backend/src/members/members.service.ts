import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  InvoiceStatus,
  MemberSubscriptionStatus,
  MembershipStatus,
  Prisma,
} from '@prisma/client';
import { randomInt } from 'crypto';
import { AuditService } from '@/audit/audit.service';
import { buildPaginationMeta } from '@/common/dto/pagination.dto';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import {
  AssignMemberPlanDto,
  CreateMemberDto,
  ListMembersQueryDto,
  UpdateMemberDto,
} from './dto/members.dto';

@Injectable()
export class MembersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  async listMembers(ctx: TenantRequestContext, query: ListMembersQueryDto) {
    const tenantId = ctx.tenantId!;

    if (
      query.branchId &&
      ctx.scopedBranchIds &&
      !ctx.scopedBranchIds.includes(query.branchId)
    ) {
      throw new ForbiddenException('You do not have access to the requested branch');
    }

    const where: Prisma.MemberWhereInput = {
      tenantId,
      deletedAt: null,
      ...(query.status ? { status: query.status } : {}),
      ...(query.branchId
        ? { homeBranchId: query.branchId }
        : ctx.scopedBranchIds
          ? { homeBranchId: { in: ctx.scopedBranchIds } }
          : {}),
    };

    if (query.search) {
      where.OR = [
        { fullName: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { memberCode: { contains: query.search, mode: 'insensitive' } },
        { phone: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.member.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          homeBranch: { select: { id: true, code: true, name: true } },
          subscriptions: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: { plan: { select: { id: true, name: true, category: true } } },
          },
        },
      }),
      this.prisma.member.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getMember(ctx: TenantRequestContext, id: string) {
    const member = await this.prisma.member.findFirst({
      where: {
        id,
        tenantId: ctx.tenantId!,
        deletedAt: null,
      },
      include: {
        homeBranch: { select: { id: true, code: true, name: true } },
        subscriptions: {
          orderBy: { createdAt: 'desc' },
          include: { plan: true },
        },
        attendanceLogs: {
          orderBy: { checkInAt: 'desc' },
          take: 10,
          include: { branch: { select: { id: true, name: true } } },
        },
        invoices: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found');
    }

    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(member.homeBranchId)) {
      throw new ForbiddenException('You do not have access to this member branch');
    }

    const pendingBalance = member.invoices
      .filter(
        (inv) =>
          inv.status === InvoiceStatus.PENDING ||
          inv.status === InvoiceStatus.PARTIALLY_PAID,
      )
      .reduce(
        (sum, inv) => sum + (Number(inv.totalAmount) - Number(inv.paidAmount)),
        0,
      );

    return {
      ...member,
      pendingBalance: Number(pendingBalance.toFixed(2)),
    };
  }

  async createMember(ctx: TenantRequestContext, dto: CreateMemberDto, actorId: string) {
    const tenantId = ctx.tenantId!;

    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(dto.homeBranchId)) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    const [branch, memberCount, latestSub, tenantSettings] = await Promise.all([
      this.prisma.branch.findFirst({
        where: { id: dto.homeBranchId, tenantId, deletedAt: null },
      }),
      this.prisma.member.count({ where: { tenantId, deletedAt: null } }),
      this.prisma.tenantSubscription.findFirst({
        where: { tenantId },
        orderBy: { createdAt: 'desc' },
        include: { saasPlan: true },
      }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
    ]);

    if (!branch) {
      throw new NotFoundException('Home branch not found in this tenant');
    }

    const maxMembers = latestSub?.saasPlan.maxMembers ?? 350;
    if (memberCount >= maxMembers) {
      throw new ForbiddenException(
        `Current SaaS plan allows up to ${maxMembers} members. Upgrade your plan to add more.`,
      );
    }

    const memberCode = dto.memberCode?.trim().toUpperCase() || (await this.generateMemberCode(tenantId));
    const duplicateCode = await this.prisma.member.findUnique({
      where: { tenantId_memberCode: { tenantId, memberCode } },
    });
    if (duplicateCode) {
      throw new ConflictException(`Member code ${memberCode} already exists`);
    }

    let plan = null;
    if (dto.planId) {
      plan = await this.prisma.membershipPlan.findFirst({
        where: { id: dto.planId, tenantId, deletedAt: null, isActive: true },
      });
      if (!plan) {
        throw new NotFoundException('Selected membership plan not found or inactive');
      }
    }

    const taxPct = Number(tenantSettings?.taxPercentage ?? 0);

    const created = await this.prisma.$transaction(async (tx) => {
      const member = await tx.member.create({
        data: {
          tenantId,
          homeBranchId: dto.homeBranchId,
          memberCode,
          fullName: dto.fullName.trim(),
          email: dto.email.trim().toLowerCase(),
          phone: dto.phone.trim(),
          gender: dto.gender?.trim() ?? null,
          dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : null,
          goal: dto.goal?.trim() ?? null,
          weightKg: dto.weightKg !== undefined ? dto.weightKg.toFixed(2) : null,
          bodyFatPct: dto.bodyFatPct !== undefined ? dto.bodyFatPct.toFixed(2) : null,
          emergencyContact: dto.emergencyContact?.trim() ?? null,
          status: MembershipStatus.ACTIVE,
        },
      });

      if (plan) {
        const startDate = new Date();
        const endDate = new Date(
          startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000,
        );

        const subscription = await tx.memberSubscription.create({
          data: {
            tenantId,
            memberId: member.id,
            planId: plan.id,
            branchId: dto.homeBranchId,
            status: MemberSubscriptionStatus.ACTIVE,
            startDate,
            endDate,
            autoRenew: dto.autoRenew ?? false,
          },
        });

        const subtotal = Number(plan.price);
        const taxAmount = Number(((subtotal * taxPct) / 100).toFixed(2));
        const totalAmount = Number((subtotal + taxAmount).toFixed(2));

        await tx.invoice.create({
          data: {
            tenantId,
            branchId: dto.homeBranchId,
            memberId: member.id,
            subscriptionId: subscription.id,
            invoiceNumber: this.generateInvoiceNumber(),
            description: `${plan.name} — Initial Enrollment`,
            subtotal: subtotal.toFixed(2),
            taxAmount: taxAmount.toFixed(2),
            totalAmount: totalAmount.toFixed(2),
            paidAmount: '0.00',
            status: totalAmount === 0 ? InvoiceStatus.PAID : InvoiceStatus.PENDING,
            dueDate: startDate,
          },
        });
      }

      return member;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'member.created',
      entityType: 'Member',
      entityId: created.id,
      metadata: { memberCode: created.memberCode, homeBranchId: dto.homeBranchId },
    });

    return this.getMember(ctx, created.id);
  }

  async updateMember(
    ctx: TenantRequestContext,
    id: string,
    dto: UpdateMemberDto,
    actorId: string,
  ) {
    const existing = await this.getMember(ctx, id);

    if (dto.homeBranchId) {
      if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(dto.homeBranchId)) {
        throw new ForbiddenException('You do not have access to the target branch');
      }
      const branch = await this.prisma.branch.findFirst({
        where: { id: dto.homeBranchId, tenantId: ctx.tenantId!, deletedAt: null },
      });
      if (!branch) {
        throw new NotFoundException('Target branch not found');
      }
    }

    const updated = await this.prisma.member.update({
      where: { id: existing.id },
      data: {
        ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
        ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
        ...(dto.phone !== undefined ? { phone: dto.phone.trim() } : {}),
        ...(dto.homeBranchId !== undefined ? { homeBranchId: dto.homeBranchId } : {}),
        ...(dto.goal !== undefined ? { goal: dto.goal.trim() } : {}),
        ...(dto.weightKg !== undefined ? { weightKg: dto.weightKg.toFixed(2) } : {}),
        ...(dto.bodyFatPct !== undefined
          ? { bodyFatPct: dto.bodyFatPct.toFixed(2) }
          : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
      },
    });

    await this.audit.log({
      tenantId: ctx.tenantId!,
      actorId,
      action: 'member.updated',
      entityType: 'Member',
      entityId: id,
    });

    return updated;
  }

  async deleteMember(ctx: TenantRequestContext, id: string, actorId: string) {
    await this.getMember(ctx, id);

    await this.prisma.member.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        status: MembershipStatus.SUSPENDED,
      },
    });

    await this.audit.log({
      tenantId: ctx.tenantId!,
      actorId,
      action: 'member.deleted',
      entityType: 'Member',
      entityId: id,
    });

    return { deleted: true, id };
  }

  async assignPlan(
    ctx: TenantRequestContext,
    memberId: string,
    dto: AssignMemberPlanDto,
    actorId: string,
  ) {
    const tenantId = ctx.tenantId!;
    const member = await this.getMember(ctx, memberId);

    const branchId = dto.branchId ?? member.homeBranchId;
    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(branchId)) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    const [plan, tenantSettings] = await Promise.all([
      this.prisma.membershipPlan.findFirst({
        where: { id: dto.planId, tenantId, deletedAt: null, isActive: true },
      }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
    ]);
    if (!plan) {
      throw new NotFoundException('Membership plan not found or inactive');
    }

    const taxPct = Number(tenantSettings?.taxPercentage ?? 0);
    const startDate = new Date();
    const endDate = new Date(
      startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000,
    );

    const result = await this.prisma.$transaction(async (tx) => {
      await tx.memberSubscription.updateMany({
        where: {
          tenantId,
          memberId,
          status: MemberSubscriptionStatus.ACTIVE,
        },
        data: { status: MemberSubscriptionStatus.EXPIRED },
      });

      const subscription = await tx.memberSubscription.create({
        data: {
          tenantId,
          memberId,
          planId: plan.id,
          branchId,
          status: MemberSubscriptionStatus.ACTIVE,
          startDate,
          endDate,
          autoRenew: dto.autoRenew ?? false,
        },
        include: { plan: true },
      });

      await tx.member.update({
        where: { id: memberId },
        data: { status: MembershipStatus.ACTIVE },
      });

      const subtotal = Number(plan.price);
      const taxAmount = Number(((subtotal * taxPct) / 100).toFixed(2));
      const totalAmount = Number((subtotal + taxAmount).toFixed(2));

      const invoice = await tx.invoice.create({
        data: {
          tenantId,
          branchId,
          memberId,
          subscriptionId: subscription.id,
          invoiceNumber: this.generateInvoiceNumber(),
          description: `${plan.name} — Subscription`,
          subtotal: subtotal.toFixed(2),
          taxAmount: taxAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
          paidAmount: '0.00',
          status: totalAmount === 0 ? InvoiceStatus.PAID : InvoiceStatus.PENDING,
          dueDate: startDate,
        },
      });

      return { subscription, invoice };
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'member.subscription_assigned',
      entityType: 'MemberSubscription',
      entityId: result.subscription.id,
      metadata: { memberId, planId: plan.id },
    });

    return result;
  }

  async freezeMembership(ctx: TenantRequestContext, memberId: string, actorId: string) {
    const tenantId = ctx.tenantId!;
    await this.getMember(ctx, memberId);

    const [activeSub, settings] = await Promise.all([
      this.prisma.memberSubscription.findFirst({
        where: { tenantId, memberId, status: MemberSubscriptionStatus.ACTIVE },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
    ]);

    if (!activeSub) {
      throw new BadRequestException('Member has no active subscription to freeze');
    }

    const maxFreezeDays = settings?.freezeMaxDaysPerYear ?? 30;
    if (activeSub.freezeDaysUsed >= maxFreezeDays) {
      throw new BadRequestException(
        `Maximum freeze allowance (${maxFreezeDays} days) has been exhausted`,
      );
    }

    const now = new Date();
    const updated = await this.prisma.$transaction(async (tx) => {
      const sub = await tx.memberSubscription.update({
        where: { id: activeSub.id },
        data: {
          status: MemberSubscriptionStatus.FROZEN,
          frozenAt: now,
        },
      });

      await tx.member.update({
        where: { id: memberId },
        data: { status: MembershipStatus.FROZEN },
      });

      return sub;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'member.subscription_frozen',
      entityType: 'MemberSubscription',
      entityId: activeSub.id,
      metadata: { memberId },
    });

    return updated;
  }

  async unfreezeMembership(ctx: TenantRequestContext, memberId: string, actorId: string) {
    const tenantId = ctx.tenantId!;
    await this.getMember(ctx, memberId);

    const frozenSub = await this.prisma.memberSubscription.findFirst({
      where: { tenantId, memberId, status: MemberSubscriptionStatus.FROZEN },
      orderBy: { createdAt: 'desc' },
    });

    if (!frozenSub) {
      throw new BadRequestException('Member has no frozen subscription to resume');
    }

    const now = new Date();
    const frozenMs = frozenSub.frozenAt
      ? Math.max(0, now.getTime() - frozenSub.frozenAt.getTime())
      : 0;
    const frozenDays = Math.ceil(frozenMs / (24 * 60 * 60 * 1000));
    const newEndDate = new Date(frozenSub.endDate.getTime() + frozenMs);

    const updated = await this.prisma.$transaction(async (tx) => {
      const sub = await tx.memberSubscription.update({
        where: { id: frozenSub.id },
        data: {
          status: MemberSubscriptionStatus.ACTIVE,
          frozenAt: null,
          freezeDaysUsed: frozenSub.freezeDaysUsed + frozenDays,
          endDate: newEndDate,
        },
      });

      await tx.member.update({
        where: { id: memberId },
        data: { status: MembershipStatus.ACTIVE },
      });

      return sub;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'member.subscription_unfrozen',
      entityType: 'MemberSubscription',
      entityId: frozenSub.id,
      metadata: { memberId, extendedDays: frozenDays },
    });

    return updated;
  }

  private async generateMemberCode(tenantId: string): Promise<string> {
    const count = await this.prisma.member.count({ where: { tenantId } });
    let candidate = `FF-${1001 + count}`;
    const exists = await this.prisma.member.findUnique({
      where: { tenantId_memberCode: { tenantId, memberCode: candidate } },
    });
    if (!exists) {
      return candidate;
    }
    candidate = `FF-${randomInt(10000, 99999)}`;
    return candidate;
  }

  private generateInvoiceNumber(): string {
    const year = new Date().getUTCFullYear();
    const rand = randomInt(100000, 999999);
    return `INV-${year}-${rand}`;
  }
}
