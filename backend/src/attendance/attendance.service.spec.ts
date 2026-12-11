import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BranchStatus, MembershipStatus } from '@prisma/client';
import { TokenService } from '@/common/security/token.service';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { AttendanceService } from './attendance.service';

describe('AttendanceService', () => {
  let service: AttendanceService;
  let tokenService: TokenService;
  let redis: { claimSingleUseNonce: jest.Mock };
  let audit: { log: jest.Mock };
  let prisma: {
    member: { findFirst: jest.Mock; update: jest.Mock };
    branch: { findFirst: jest.Mock };
    tenantSettings: { findUnique: jest.Mock };
    attendanceLog: { findFirst: jest.Mock; count: jest.Mock; create: jest.Mock };
    $transaction: jest.Mock;
  };

  const ctx: TenantRequestContext = {
    tenantId: 'tenant-1',
    branchId: 'branch-1',
    isPlatformContext: false,
    roles: ['RECEPTIONIST'],
    permissions: ['attendance.read', 'attendance.checkin'],
    scopedBranchIds: null,
  };

  beforeEach(() => {
    tokenService = new TokenService(new ConfigService({}));
    redis = { claimSingleUseNonce: jest.fn().mockResolvedValue(true) };
    audit = { log: jest.fn().mockResolvedValue(undefined) };
    prisma = {
      member: { findFirst: jest.fn(), update: jest.fn() },
      branch: { findFirst: jest.fn() },
      tenantSettings: { findUnique: jest.fn().mockResolvedValue({ allowMultiBranchAccess: true }) },
      attendanceLog: { findFirst: jest.fn(), count: jest.fn(), create: jest.fn() },
      $transaction: jest.fn(),
    };

    service = new AttendanceService(
      prisma as never,
      tokenService,
      redis as never,
      audit as never,
    );
  });

  it('rejects replayed QR token when nonce was already claimed', async () => {
    const qr = tokenService.signQrToken({
      memberId: 'mem-1',
      tenantId: 'tenant-1',
      ttlSeconds: 60,
    });
    redis.claimSingleUseNonce.mockResolvedValueOnce(false);

    await expect(service.checkIn(ctx, { qrToken: qr.token }, 'actor-1')).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects check-in when member is frozen', async () => {
    prisma.member.findFirst.mockResolvedValue({
      id: 'mem-1',
      homeBranchId: 'branch-1',
      status: MembershipStatus.FROZEN,
      subscriptions: [],
    });

    await expect(service.checkIn(ctx, { memberId: 'mem-1' }, 'actor-1')).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('rejects check-in when branch is at full capacity', async () => {
    prisma.member.findFirst.mockResolvedValue({
      id: 'mem-1',
      homeBranchId: 'branch-1',
      status: MembershipStatus.ACTIVE,
      subscriptions: [{ plan: { allowMultiBranch: true } }],
    });
    prisma.branch.findFirst.mockResolvedValue({
      id: 'branch-1',
      name: 'Downtown',
      status: BranchStatus.ACTIVE,
      maxCapacity: 50,
    });
    prisma.attendanceLog.findFirst.mockResolvedValue(null);
    prisma.attendanceLog.count.mockResolvedValue(50);

    await expect(service.checkIn(ctx, { memberId: 'mem-1' }, 'actor-1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('rejects duplicate check-in when member is already checked in', async () => {
    prisma.member.findFirst.mockResolvedValue({
      id: 'mem-1',
      homeBranchId: 'branch-1',
      status: MembershipStatus.ACTIVE,
      subscriptions: [{ plan: { allowMultiBranch: true } }],
    });
    prisma.branch.findFirst.mockResolvedValue({
      id: 'branch-1',
      name: 'Downtown',
      status: BranchStatus.ACTIVE,
      maxCapacity: 150,
    });
    prisma.attendanceLog.findFirst.mockResolvedValue({ id: 'att-open' });
    prisma.attendanceLog.count.mockResolvedValue(10);

    await expect(service.checkIn(ctx, { memberId: 'mem-1' }, 'actor-1')).rejects.toThrow(
      ConflictException,
    );
  });
});
