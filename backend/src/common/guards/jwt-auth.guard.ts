import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserStatus } from '@prisma/client';
import { IS_PUBLIC_KEY } from '@/common/constants/app.constants';
import { RequestWithAuth } from '@/common/decorators/auth.decorators';
import { TokenService } from '@/common/security/token.service';
import { UserRoleContext } from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/redis/redis.service';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokenService: TokenService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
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
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Bearer authorization header');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Missing access token');
    }

    const payload = this.tokenService.verifyAccessToken(token);

    // Check token revocation blacklist in Redis
    const blacklisted = await this.redis.get(`auth:blacklist:${payload.jti}`);
    if (blacklisted) {
      throw new UnauthorizedException('Access token has been revoked');
    }

    const user = await this.prisma.user.findFirst({
      where: { id: payload.sub, deletedAt: null },
      select: {
        id: true,
        email: true,
        fullName: true,
        isPlatformUser: true,
        status: true,
        roleAssignments: {
          where: { isActive: true },
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('User account no longer exists');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException(`Account is ${user.status.toLowerCase()}`);
    }

    const assignments: UserRoleContext[] = user.roleAssignments.map((a) => ({
      assignmentId: a.id,
      roleId: a.role.id,
      roleCode: a.role.code,
      roleName: a.role.name,
      scope: a.role.scope,
      tenantId: a.tenantId,
      branchId: a.branchId,
      permissions: a.role.rolePermissions.map((rp) => rp.permission.code),
    }));

    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isPlatformUser: user.isPlatformUser,
      status: user.status,
      activeTenantId: payload.activeTenantId,
      jti: payload.jti,
      tokenExp: payload.exp,
      assignments,
    };

    return true;
  }
}
