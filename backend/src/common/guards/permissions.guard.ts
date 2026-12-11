import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  IS_PUBLIC_KEY,
  PLATFORM_ONLY_KEY,
  REQUIRE_PERMISSIONS_KEY,
} from '@/common/constants/app.constants';
import { RequestWithAuth } from '@/common/decorators/auth.decorators';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const req = context.switchToHttp().getRequest<RequestWithAuth>();
    const user = req.user;
    const tenantContext = req.tenantContext;

    if (!user || !tenantContext) {
      throw new ForbiddenException('Security context could not be established');
    }

    const isPlatformOnly = this.reflector.getAllAndOverride<boolean>(PLATFORM_ONLY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPlatformOnly && !user.isPlatformUser) {
      throw new ForbiddenException('This endpoint requires platform administrator privileges');
    }

    const requiredPermissions = this.reflector.getAllAndOverride<string[] | undefined>(
      REQUIRE_PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const granted = new Set(tenantContext.permissions);
    const missing = requiredPermissions.filter((perm) => !granted.has(perm));
    if (missing.length > 0) {
      throw new ForbiddenException(
        `Missing required permission(s): ${missing.join(', ')}`,
      );
    }

    return true;
  }
}
