import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AttendanceStatus,
  BranchStatus,
  EntryMethod,
  MemberSubscriptionStatus,
  MembershipStatus,
  Prisma,
} from '@prisma/client';
import { AuditService } from '@/audit/audit.service';
import { buildPaginationMeta } from '@/common/dto/pagination.dto';
import { TokenService } from '@/common/security/token.service';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/redis/redis.service';
import {
  CheckInDto,
  CheckOutDto,
  GenerateQrTokenDto,
  ListAttendanceQueryDto,
} from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly redis: RedisService,
    private readonly audit: AuditService,
  ) {}

  async generateQrToken(
    ctx: TenantRequestContext,
    dto: GenerateQrTokenDto,
    user: AuthenticatedUser,
  ) {
    const tenantId = ctx.tenantId!;

    const member = dto.memberId
      ? await this.prisma.member.findFirst({
          where: { id: dto.memberId, tenantId, deletedAt: null },
        })
      : await this.prisma.member.findFirst({
          where: { userId: user.id, tenantId, deletedAt: null },
        });

    if (!member) {
      throw new NotFoundException('Member profile not found for QR generation');
    }

    if (
      member.status !== MembershipStatus.ACTIVE &&
      member.status !== MembershipStatus.EXPIRING
    ) {
      throw new ForbiddenException(
        `Cannot generate check-in QR while membership is ${member.status.toLowerCase()}`,
      );
    }

    const settings = await this.prisma.tenantSettings.findUnique({
      where: { tenantId },
    });
    const ttlSeconds = settings?.qrTokenTtlSeconds ?? 60;

    const qr = this.tokenService.signQrToken({
      memberId: member.id,
      tenantId,
      ttlSeconds,
    });

    return {
      qrToken: qr.token,
      expiresAt: qr.expiresAt,
      ttlSeconds,
      member: {
        id: member.id,
        memberCode: member.memberCode,
        fullName: member.fullName,
      },
    };
  }

  async checkIn(ctx: TenantRequestContext, dto: CheckInDto, actorId: string) {
    const tenantId = ctx.tenantId!;
    let resolvedMemberId = dto.memberId;
    let entryMethod = dto.entryMethod ?? EntryMethod.RECEPTION_DESK;

    if (dto.qrToken) {
      const qrPayload = this.tokenService.verifyQrToken(dto.qrToken);
      if (qrPayload.tenantId !== tenantId) {
        throw new ForbiddenException('QR token does not belong to this gym tenant');
      }

      const claimed = await this.redis.claimSingleUseNonce(
        `qr:nonce:${qrPayload.nonce}`,
        120,
        true,
      );
      if (!claimed) {
        throw new UnauthorizedException('QR check-in token has already been used');
      }

      resolvedMemberId = qrPayload.sub;
      entryMethod = dto.entryMethod ?? EntryMethod.QR_SCAN;
    }

    if (!resolvedMemberId && !dto.memberCode) {
      throw new BadRequestException(
        'Provide qrToken, memberId, or memberCode to perform check-in',
      );
    }

    const member = await this.prisma.member.findFirst({
      where: {
        tenantId,
        deletedAt: null,
        ...(resolvedMemberId
          ? { id: resolvedMemberId }
          : { memberCode: dto.memberCode!.trim().toUpperCase() }),
      },
      include: {
        subscriptions: {
          where: { status: MemberSubscriptionStatus.ACTIVE },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { plan: true },
        },
      },
    });

    if (!member) {
      throw new NotFoundException('Member not found in this tenant');
    }

    if (
      member.status !== MembershipStatus.ACTIVE &&
      member.status !== MembershipStatus.EXPIRING
    ) {
      throw new ForbiddenException(
        `Check-in denied: membership status is ${member.status.toLowerCase()}`,
      );
    }

    const targetBranchId = dto.branchId ?? ctx.branchId ?? member.homeBranchId;
    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(targetBranchId)) {
      throw new ForbiddenException('You do not have access to check in at this branch');
    }

    const [branch, tenantSettings, activeOpenLog, currentOccupancy] = await Promise.all([
      this.prisma.branch.findFirst({
        where: { id: targetBranchId, tenantId, deletedAt: null },
      }),
      this.prisma.tenantSettings.findUnique({ where: { tenantId } }),
      this.prisma.attendanceLog.findFirst({
        where: {
          tenantId,
          memberId: member.id,
          status: AttendanceStatus.CHECKED_IN,
        },
      }),
      this.prisma.attendanceLog.count({
        where: {
          tenantId,
          branchId: targetBranchId,
          status: AttendanceStatus.CHECKED_IN,
        },
      }),
    ]);

    if (!branch || branch.status !== BranchStatus.ACTIVE) {
      throw new NotFoundException('Target branch is unavailable or inactive');
    }

    if (targetBranchId !== member.homeBranchId) {
      const tenantAllows = tenantSettings?.allowMultiBranchAccess ?? true;
      const activePlanAllows = member.subscriptions[0]?.plan.allowMultiBranch ?? true;
      if (!tenantAllows || !activePlanAllows) {
        throw new ForbiddenException(
          'Member subscription does not include multi-branch access',
        );
      }
    }

    if (activeOpenLog) {
      throw new ConflictException('Member is already checked in');
    }

    if (currentOccupancy >= branch.maxCapacity) {
      throw new BadRequestException(
        `Branch '${branch.name}' is at full capacity (${branch.maxCapacity})`,
      );
    }

    const now = new Date();
    const isSameUtcDay =
      member.lastCheckInAt !== null &&
      member.lastCheckInAt.toISOString().slice(0, 10) === now.toISOString().slice(0, 10);

    const log = await this.prisma.$transaction(async (tx) => {
      const created = await tx.attendanceLog.create({
        data: {
          tenantId,
          branchId: targetBranchId,
          memberId: member.id,
          checkedInByUserId: actorId,
          entryMethod,
          status: AttendanceStatus.CHECKED_IN,
          checkInAt: now,
          notes: dto.notes?.trim() ?? null,
        },
        include: {
          member: {
            select: { id: true, memberCode: true, fullName: true, status: true },
          },
          branch: { select: { id: true, code: true, name: true } },
        },
      });

      await tx.member.update({
        where: { id: member.id },
        data: {
          totalVisits: { increment: 1 },
          attendanceStreak: isSameUtcDay ? member.attendanceStreak : { increment: 1 },
          lastCheckInAt: now,
        },
      });

      return created;
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'attendance.checked_in',
      entityType: 'AttendanceLog',
      entityId: log.id,
      metadata: {
        memberId: member.id,
        branchId: targetBranchId,
        entryMethod,
      },
    });

    return log;
  }

  async checkOut(ctx: TenantRequestContext, dto: CheckOutDto, actorId: string) {
    const tenantId = ctx.tenantId!;

    if (!dto.attendanceId && !dto.memberId && !dto.memberCode) {
      throw new BadRequestException(
        'Provide attendanceId, memberId, or memberCode to check out',
      );
    }

    let memberId = dto.memberId;
    if (!dto.attendanceId && !memberId && dto.memberCode) {
      const member = await this.prisma.member.findUnique({
        where: {
          tenantId_memberCode: {
            tenantId,
            memberCode: dto.memberCode.trim().toUpperCase(),
          },
        },
        select: { id: true },
      });
      if (!member) {
        throw new NotFoundException('Member not found');
      }
      memberId = member.id;
    }

    const openLog = await this.prisma.attendanceLog.findFirst({
      where: {
        tenantId,
        status: AttendanceStatus.CHECKED_IN,
        ...(dto.attendanceId ? { id: dto.attendanceId } : { memberId }),
      },
      orderBy: { checkInAt: 'desc' },
    });

    if (!openLog) {
      throw new NotFoundException('No active check-in record found');
    }

    if (ctx.scopedBranchIds && !ctx.scopedBranchIds.includes(openLog.branchId)) {
      throw new ForbiddenException('You do not have access to this branch');
    }

    const updated = await this.prisma.attendanceLog.update({
      where: { id: openLog.id },
      data: {
        status: AttendanceStatus.CHECKED_OUT,
        checkOutAt: new Date(),
      },
      include: {
        member: { select: { id: true, memberCode: true, fullName: true } },
        branch: { select: { id: true, code: true, name: true } },
      },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'attendance.checked_out',
      entityType: 'AttendanceLog',
      entityId: updated.id,
      metadata: { memberId: updated.memberId, branchId: updated.branchId },
    });

    return updated;
  }

  async listAttendance(ctx: TenantRequestContext, query: ListAttendanceQueryDto) {
    const tenantId = ctx.tenantId!;

    if (
      query.branchId &&
      ctx.scopedBranchIds &&
      !ctx.scopedBranchIds.includes(query.branchId)
    ) {
      throw new ForbiddenException('You do not have access to the requested branch');
    }

    const where: Prisma.AttendanceLogWhereInput = {
      tenantId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.memberId ? { memberId: query.memberId } : {}),
      ...(query.branchId
        ? { branchId: query.branchId }
        : ctx.scopedBranchIds
          ? { branchId: { in: ctx.scopedBranchIds } }
          : {}),
    };

    if (query.search) {
      where.member = {
        OR: [
          { fullName: { contains: query.search, mode: 'insensitive' } },
          { memberCode: { contains: query.search, mode: 'insensitive' } },
        ],
      };
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.prisma.attendanceLog.findMany({
        where,
        orderBy: { checkInAt: 'desc' },
        skip,
        take: query.limit,
        include: {
          member: {
            select: {
              id: true,
              memberCode: true,
              fullName: true,
              status: true,
            },
          },
          branch: { select: { id: true, code: true, name: true } },
        },
      }),
      this.prisma.attendanceLog.count({ where }),
    ]);

    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getBranchOccupancy(ctx: TenantRequestContext) {
    const tenantId = ctx.tenantId!;
    const branches = await this.prisma.branch.findMany({
      where: {
        tenantId,
        deletedAt: null,
        ...(ctx.scopedBranchIds ? { id: { in: ctx.scopedBranchIds } } : {}),
      },
      select: { id: true, code: true, name: true, maxCapacity: true, status: true },
      orderBy: { name: 'asc' },
    });

    const grouped = await this.prisma.attendanceLog.groupBy({
      by: ['branchId'],
      where: {
        tenantId,
        branchId: { in: branches.map((b) => b.id) },
        status: AttendanceStatus.CHECKED_IN,
      },
      _count: { _all: true },
    });

    const countMap = new Map(grouped.map((g) => [g.branchId, g._count._all]));

    return branches.map((b) => {
      const checkedInCount = countMap.get(b.id) ?? 0;
      const utilizationPct =
        b.maxCapacity > 0 ? Math.round((checkedInCount / b.maxCapacity) * 100) : 0;
      return {
        branchId: b.id,
        code: b.code,
        name: b.name,
        maxCapacity: b.maxCapacity,
        checkedInCount,
        utilizationPct,
        status: b.status,
      };
    });
  }
}
