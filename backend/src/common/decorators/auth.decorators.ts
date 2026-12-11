import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Request } from 'express';
import {
  IS_PUBLIC_KEY,
  PLATFORM_ONLY_KEY,
  REQUIRE_PERMISSIONS_KEY,
  SKIP_TENANT_CHECK_KEY,
} from '@/common/constants/app.constants';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const PlatformOnly = () => SetMetadata(PLATFORM_ONLY_KEY, true);

export const SkipTenantCheck = () => SetMetadata(SKIP_TENANT_CHECK_KEY, true);

export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(REQUIRE_PERMISSIONS_KEY, permissions);

export type RequestWithAuth = Request & {
  user?: AuthenticatedUser;
  tenantContext?: TenantRequestContext;
};

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser | undefined => {
    const req = ctx.switchToHttp().getRequest<RequestWithAuth>();
    return req.user;
  },
);

export const TenantContext = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): TenantRequestContext | undefined => {
    const req = ctx.switchToHttp().getRequest<RequestWithAuth>();
    return req.tenantContext;
  },
);
