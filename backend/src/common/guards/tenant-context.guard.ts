import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RoleScope, TenantStatus } from '@prisma/client';
import {
  BRANCH_HEADER,
  IS_PUBLIC_KEY,
  PLATFORM_ONLY_KEY,
  SKIP_TENANT_CHECK_KEY,
  TENANT_HEADER,
} from '@/common/constants/app.constants';
import { RequestWithAuth } from '@/common/decorators/auth.decorators';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class TenantContextGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const req = context.switchToHttp().getRequest<RequestWithAuth>();
    const user = req.user;
    if (!user) {
      return false;
    }

    const isPlatformOnly = this.reflector.getAllAndOverride<boolean>(PLATFORM_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const platformAssignments = user.assignments.filter((a) => a.scope === RoleScope.PLATFORM);

    if (isPlatformOnly) {
      const roles = Array.from(new Set(platformAssignments.map((a) => a.roleCode)));
      const permissions = Array.from(
        new Set(platformAssignments.flatMap((a) => a.permissions)),
      );
      req.tenantContext = {
        tenantId: null,
        branchId: null,
        isPlatformContext: true,
        roles,
        permissions,
        scopedBranchIds: null,
      };
      return true;
    }

    const skipTenantCheck = this.reflector.getAllAndOverride<boolean>(SKIP_TENANT_CHECK_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const headerTenantId = this.extractHeader(req.headers[TENANT_HEADER]);
    const tenantAssignments = user.assignments.filter(
      (a) => a.scope === RoleScope.TENANT && a.tenantId !== null,
    );
    const uniqueUserTenantIds = Array.from(
      new Set(tenantAssignments.map((a) => a.tenantId as string)),
    );

    const resolvedTenantId =
      headerTenantId ??
      user.activeTenantId ??
      (uniqueUserTenantIds.length === 1 ? uniqueUserTenantIds[0] : null);

    if (skipTenantCheck) {
      const matchingAssignments = resolvedTenantId
        ? tenantAssignments.filter((a) => a.tenantId === resolvedTenantId)
        : [];
      const activePool = [...platformAssignments, ...matchingAssignments];
      req.tenantContext = {
        tenantId: resolvedTenantId,
        branchId: null,
        isPlatformContext: platformAssignments.length > 0,
        roles: Array.from(new Set(activePool.map((a) => a.roleCode))),
        permissions: Array.from(new Set(activePool.flatMap((a) => a.permissions))),
        scopedBranchIds: null,
      };
      return true;
    }

    if (!resolvedTenantId) {
      throw new BadRequestException(
        'Tenant context is required; supply the X-Tenant-Id header',
      );
    }

    const tenant = await this.prisma.tenant.findFirst({
      where: { id: resolvedTenantId, deletedAt: null },
      select: { id: true, status: true },
    });
    if (!tenant) {
      throw new NotFoundException('Requested gym tenant was not found');
    }
    if (tenant.status === TenantStatus.SUSPENDED || tenant.status === TenantStatus.INACTIVE) {
      throw new ForbiddenException(`Tenant account is ${tenant.status.toLowerCase()}`);
    }

    const matchingTenantAssignments = tenantAssignments.filter(
      (a) => a.tenantId === resolvedTenantId,
    );
    const hasPlatformPrivilege = user.isPlatformUser && platformAssignments.length > 0;

    if (matchingTenantAssignments.length === 0 && !hasPlatformPrivilege) {
      throw new ForbiddenException('You do not have access to this gym tenant');
    }

    const hasTenantWideRole =
      hasPlatformPrivilege || matchingTenantAssignments.some((a) => a.branchId === null);
    const scopedBranchIds = hasTenantWideRole
      ? null
      : Array.from(
          new Set(
            matchingTenantAssignments
              .map((a) => a.branchId)
              .filter((id): id is string => Boolean(id)),
          ),
        );

    const headerBranchId = this.extractHeader(req.headers[BRANCH_HEADER]);
    if (headerBranchId) {
      const branch = await this.prisma.branch.findFirst({
        where: { id: headerBranchId, tenantId: resolvedTenantId, deletedAt: null },
        select: { id: true },
      });
      if (!branch) {
        throw new NotFoundException('Requested branch does not belong to this tenant');
      }
      if (scopedBranchIds !== null && !scopedBranchIds.includes(headerBranchId)) {
        throw new ForbiddenException('Your role does not grant access to the requested branch');
      }
    }

    const effectiveAssignments = hasPlatformPrivilege
      ? [...platformAssignments, ...matchingTenantAssignments]
      : matchingTenantAssignments;

    req.tenantContext = {
      tenantId: resolvedTenantId,
      branchId: headerBranchId ?? (scopedBranchIds?.length === 1 ? scopedBranchIds[0] : null),
      isPlatformContext: hasPlatformPrivilege,
      roles: Array.from(new Set(effectiveAssignments.map((a) => a.roleCode))),
      permissions: Array.from(new Set(effectiveAssignments.flatMap((a) => a.permissions))),
      scopedBranchIds,
    };

    return true;
  }

  private extractHeader(value: string | string[] | undefined): string | null {
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
    if (Array.isArray(value) && value[0]?.trim().length > 0) {
      return value[0].trim();
    }
    return null;
  }
}
