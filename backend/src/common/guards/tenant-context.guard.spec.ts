import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleScope, TenantStatus, UserStatus } from '@prisma/client';
import { TenantContextGuard } from './tenant-context.guard';

describe('TenantContextGuard', () => {
  let guard: TenantContextGuard;
  let reflector: Reflector;
  let prisma: {
    tenant: { findFirst: jest.Mock };
    branch: { findFirst: jest.Mock };
  };

  beforeEach(() => {
    reflector = new Reflector();
    prisma = {
      tenant: { findFirst: jest.fn() },
      branch: { findFirst: jest.fn() },
    };
    guard = new TenantContextGuard(reflector, prisma as never);
  });

  const makeContext = (
    headers: Record<string, string>,
    user: Record<string, unknown>,
  ): { context: ExecutionContext; req: Record<string, unknown> } => {
    const req: Record<string, unknown> = { headers, user };
    const context = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => req,
      }),
    } as unknown as ExecutionContext;
    return { context, req };
  };

  it('rejects cross-tenant access when user has no role in requested tenant', async () => {
    prisma.tenant.findFirst.mockResolvedValue({
      id: 'tenant-b',
      status: TenantStatus.ACTIVE,
    });

    const { context } = makeContext(
      { 'x-tenant-id': 'tenant-b' },
      {
        id: 'user-1',
        isPlatformUser: false,
        status: UserStatus.ACTIVE,
        activeTenantId: 'tenant-a',
        assignments: [
          {
            assignmentId: 'a-1',
            roleId: 'r-1',
            roleCode: 'GYM_OWNER',
            roleName: 'Gym Owner',
            scope: RoleScope.TENANT,
            tenantId: 'tenant-a',
            branchId: null,
            permissions: ['members.read'],
          },
        ],
      },
    );

    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });

  it('rejects suspended tenants', async () => {
    prisma.tenant.findFirst.mockResolvedValue({
      id: 'tenant-a',
      status: TenantStatus.SUSPENDED,
    });

    const { context } = makeContext(
      { 'x-tenant-id': 'tenant-a' },
      {
        id: 'user-1',
        isPlatformUser: false,
        status: UserStatus.ACTIVE,
        activeTenantId: 'tenant-a',
        assignments: [
          {
            assignmentId: 'a-1',
            roleId: 'r-1',
            roleCode: 'GYM_OWNER',
            roleName: 'Gym Owner',
            scope: RoleScope.TENANT,
            tenantId: 'tenant-a',
            branchId: null,
            permissions: ['members.read'],
          },
        ],
      },
    );

    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });

  it('enforces branch scope when staff is assigned to a specific branch', async () => {
    prisma.tenant.findFirst.mockResolvedValue({
      id: 'tenant-a',
      status: TenantStatus.ACTIVE,
    });
    prisma.branch.findFirst.mockResolvedValue({ id: 'branch-2' });

    const { context } = makeContext(
      { 'x-tenant-id': 'tenant-a', 'x-branch-id': 'branch-2' },
      {
        id: 'user-2',
        isPlatformUser: false,
        status: UserStatus.ACTIVE,
        activeTenantId: 'tenant-a',
        assignments: [
          {
            assignmentId: 'a-2',
            roleId: 'r-2',
            roleCode: 'RECEPTIONIST',
            roleName: 'Receptionist',
            scope: RoleScope.TENANT,
            tenantId: 'tenant-a',
            branchId: 'branch-1',
            permissions: ['members.read'],
          },
        ],
      },
    );

    await expect(guard.canActivate(context)).rejects.toThrow(ForbiddenException);
  });
});
