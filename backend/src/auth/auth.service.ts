import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  RoleScope,
  SubscriptionStatus,
  TenantStatus,
  UserStatus,
} from '@prisma/client';
import { randomUUID } from 'crypto';
import { AuditService } from '@/audit/audit.service';
import { SYSTEM_ROLES } from '@/common/constants/app.constants';
import { TokenService } from '@/common/security/token.service';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/redis/redis.service';
import {
  LoginDto,
  LogoutDto,
  RefreshTokenDto,
  RegisterGymDto,
  RequestOtpDto,
  VerifyOtpDto,
} from './dto/auth.dto';

export interface RequestMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly redis: RedisService,
    private readonly audit: AuditService,
    private readonly configService: ConfigService,
  ) {}

  async registerGym(dto: RegisterGymDto, meta: RequestMeta) {
    const email = dto.email.trim().toLowerCase();

    const existingUser = await this.prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const planCode = dto.planCode ?? 'GROWTH';
    const saasPlan = await this.prisma.saasPlan.findUnique({
      where: { code: planCode },
    });
    if (!saasPlan || !saasPlan.isActive) {
      throw new NotFoundException(`SaaS plan ${planCode} is not available`);
    }

    const ownerRole = await this.prisma.role.findFirst({
      where: { tenantId: null, code: SYSTEM_ROLES.GYM_OWNER },
      include: {
        rolePermissions: { include: { permission: true } },
      },
    });
    if (!ownerRole) {
      throw new NotFoundException('System GYM_OWNER role is not seeded');
    }

    const passwordHash = await this.tokenService.hashPassword(dto.password);
    const slug = await this.generateUniqueSlug(dto.gymName);

    const now = new Date();
    const trialEnd = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.gymName.trim(),
          slug,
          ownerEmail: email,
          phone: dto.phone?.trim() ?? null,
          currency: dto.currency ?? 'INR',
          timezone: dto.timezone ?? 'Asia/Kolkata',
          status: TenantStatus.TRIAL,
          settings: {
            create: {
              allowMultiBranchAccess: true,
              qrTokenTtlSeconds: 60,
            },
          },
          subscriptions: {
            create: {
              saasPlanId: saasPlan.id,
              status: SubscriptionStatus.TRIALING,
              currentPeriodStart: now,
              currentPeriodEnd: trialEnd,
            },
          },
        },
      });

      const branch = await tx.branch.create({
        data: {
          tenantId: tenant.id,
          code: 'MAIN',
          name: `${dto.gymName.trim()} Main`,
          city: dto.city.trim(),
          maxCapacity: 150,
          settings: {
            create: {
              tenantId: tenant.id,
              gateIntegration: false,
            },
          },
        },
      });

      const user = await tx.user.create({
        data: {
          email,
          phone: dto.phone?.trim() ?? null,
          fullName: dto.ownerName.trim(),
          passwordHash,
          status: UserStatus.ACTIVE,
          emailVerified: false,
        },
      });

      await tx.userRoleAssignment.create({
        data: {
          userId: user.id,
          roleId: ownerRole.id,
          tenantId: tenant.id,
          branchId: null,
        },
      });

      return { tenant, branch, user };
    });

    const sessionTokens = await this.createSessionAndTokens(
      result.user,
      result.tenant.id,
      meta,
      'Web Onboarding',
    );

    await this.audit.log({
      tenantId: result.tenant.id,
      actorId: result.user.id,
      action: 'auth.gym_registered',
      entityType: 'Tenant',
      entityId: result.tenant.id,
      metadata: { planCode, slug: result.tenant.slug },
      ipAddress: meta.ipAddress,
      requestId: meta.requestId,
    });

    return {
      ...sessionTokens,
      user: {
        id: result.user.id,
        email: result.user.email,
        fullName: result.user.fullName,
        isPlatformUser: result.user.isPlatformUser,
        activeTenantId: result.tenant.id,
        roles: [ownerRole.code],
        permissions: ownerRole.rolePermissions.map((rp) => rp.permission.code),
      },
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        slug: result.tenant.slug,
        status: result.tenant.status,
      },
      branch: {
        id: result.branch.id,
        code: result.branch.code,
        name: result.branch.name,
      },
    };
  }

  async login(dto: LoginDto, meta: RequestMeta) {
    const email = dto.email.trim().toLowerCase();

    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      include: {
        roleAssignments: {
          where: { isActive: true },
          include: {
            tenant: { select: { id: true, name: true, slug: true, status: true } },
            branch: { select: { id: true, code: true, name: true } },
            role: {
              include: {
                rolePermissions: { include: { permission: true } },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const passwordValid = await this.tokenService.verifyPassword(
      user.passwordHash,
      dto.password,
    );
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException(`Account is ${user.status.toLowerCase()}`);
    }

    const tenantIds = Array.from(
      new Set(
        user.roleAssignments
          .map((a) => a.tenantId)
          .filter((id): id is string => Boolean(id)),
      ),
    );

    let activeTenantId: string | null = null;
    if (dto.tenantId) {
      if (!tenantIds.includes(dto.tenantId) && !user.isPlatformUser) {
        throw new ForbiddenException('You do not belong to the specified tenant');
      }
      activeTenantId = dto.tenantId;
    } else if (tenantIds.length === 1) {
      activeTenantId = tenantIds[0];
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.createSessionAndTokens(
      user,
      activeTenantId,
      meta,
      dto.deviceName,
    );

    const activeAssignments = user.roleAssignments.filter(
      (a) =>
        a.role.scope === RoleScope.PLATFORM ||
        (activeTenantId !== null && a.tenantId === activeTenantId),
    );

    await this.audit.log({
      tenantId: activeTenantId,
      actorId: user.id,
      action: 'auth.login',
      entityType: 'User',
      entityId: user.id,
      metadata: { deviceName: dto.deviceName ?? null },
      ipAddress: meta.ipAddress,
      requestId: meta.requestId,
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isPlatformUser: user.isPlatformUser,
        activeTenantId,
        roles: Array.from(new Set(activeAssignments.map((a) => a.role.code))),
        permissions: Array.from(
          new Set(
            activeAssignments.flatMap((a) =>
              a.role.rolePermissions.map((rp) => rp.permission.code),
            ),
          ),
        ),
        tenants: user.roleAssignments
          .filter((a) => a.tenant !== null)
          .map((a) => ({
            tenantId: a.tenant!.id,
            name: a.tenant!.name,
            slug: a.tenant!.slug,
            status: a.tenant!.status,
            roleCode: a.role.code,
            branchId: a.branch?.id ?? null,
            branchName: a.branch?.name ?? null,
          })),
      },
    };
  }

  async refresh(dto: RefreshTokenDto, meta: RequestMeta) {
    const payload = this.tokenService.verifyRefreshToken(dto.refreshToken);

    const session = await this.prisma.userSession.findUnique({
      where: { id: payload.sessionId },
      include: {
        user: {
          include: {
            roleAssignments: { where: { isActive: true } },
          },
        },
      },
    });

    if (!session || session.userId !== payload.sub) {
      throw new UnauthorizedException('Invalid refresh session');
    }

    // Reuse detection: if session was already revoked, revoke all sessions for safety
    if (session.revokedAt !== null || session.expiresAt <= new Date()) {
      await this.prisma.userSession.updateMany({
        where: { userId: session.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token is expired or revoked');
    }

    const hashMatches = this.tokenService.verifyTokenHash(
      session.refreshTokenHash,
      dto.refreshToken,
    );
    if (!hashMatches) {
      await this.prisma.userSession.updateMany({
        where: { userId: session.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token mismatch');
    }

    if (session.user.deletedAt || session.user.status !== UserStatus.ACTIVE) {
      throw new ForbiddenException('User account is not active');
    }

    const tenantIds = Array.from(
      new Set(
        session.user.roleAssignments
          .map((a) => a.tenantId)
          .filter((id): id is string => Boolean(id)),
      ),
    );
    const activeTenantId = tenantIds.length === 1 ? tenantIds[0] : null;

    const access = this.tokenService.signAccessToken({
      sub: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      isPlatformUser: session.user.isPlatformUser,
      activeTenantId,
    });

    const newRefresh = this.tokenService.signRefreshToken({
      sub: session.user.id,
      sessionId: session.id,
    });

    await this.prisma.userSession.update({
      where: { id: session.id },
      data: {
        refreshTokenHash: this.tokenService.hashToken(newRefresh.token),
        expiresAt: newRefresh.expiresAt,
        ipAddress: meta.ipAddress ?? session.ipAddress,
        userAgent: meta.userAgent ?? session.userAgent,
      },
    });

    return {
      accessToken: access.token,
      refreshToken: newRefresh.token,
      tokenType: 'Bearer',
      expiresIn: this.tokenService.getAccessTtlSeconds(),
    };
  }

  async logout(user: AuthenticatedUser, dto: LogoutDto, meta: RequestMeta) {
    const remainingTtl = Math.max(1, user.tokenExp - Math.floor(Date.now() / 1000));
    await this.redis.setWithTtl(`auth:blacklist:${user.jti}`, '1', remainingTtl);

    if (dto.refreshToken) {
      try {
        const payload = this.tokenService.verifyRefreshToken(dto.refreshToken);
        if (payload.sub === user.id) {
          await this.prisma.userSession.updateMany({
            where: { id: payload.sessionId, userId: user.id, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
      } catch {
        // Access token is already blacklisted even if refresh token was expired/malformed
      }
    }

    await this.audit.log({
      tenantId: user.activeTenantId,
      actorId: user.id,
      action: 'auth.logout',
      entityType: 'User',
      entityId: user.id,
      ipAddress: meta.ipAddress,
      requestId: meta.requestId,
    });

    return { loggedOut: true };
  }

  async logoutAll(user: AuthenticatedUser, meta: RequestMeta) {
    const remainingTtl = Math.max(1, user.tokenExp - Math.floor(Date.now() / 1000));
    await this.redis.setWithTtl(`auth:blacklist:${user.jti}`, '1', remainingTtl);

    const updated = await this.prisma.userSession.updateMany({
      where: { userId: user.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });

    await this.audit.log({
      tenantId: user.activeTenantId,
      actorId: user.id,
      action: 'auth.logout_all',
      entityType: 'User',
      entityId: user.id,
      metadata: { revokedSessions: updated.count },
      ipAddress: meta.ipAddress,
      requestId: meta.requestId,
    });

    return { revokedSessions: updated.count };
  }

  async requestOtp(dto: RequestOtpDto) {
    const target = dto.target.trim().toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: target }, { phone: target }],
        deletedAt: null,
      },
      select: { id: true },
    });

    const otp = this.tokenService.generateOtpCode();
    const ttlSeconds = this.configService.get<number>('OTP_TTL_SECONDS', 300);
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    const otpHash = this.tokenService.hashToken(`${target}:${dto.purpose}:${otp}`);

    await this.prisma.otpVerification.create({
      data: {
        userId: user?.id ?? null,
        target,
        channel: dto.channel,
        purpose: dto.purpose,
        otpHash,
        expiresAt,
      },
    });

    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development');
    const isNonProd = nodeEnv !== 'production';

    return {
      sent: true,
      channel: dto.channel,
      purpose: dto.purpose,
      expiresInSeconds: ttlSeconds,
      ...(isNonProd ? { devOtpPreview: otp } : {}),
    };
  }

  async verifyOtp(dto: VerifyOtpDto, meta: RequestMeta) {
    const target = dto.target.trim().toLowerCase();

    const record = await this.prisma.otpVerification.findFirst({
      where: {
        target,
        purpose: dto.purpose,
        consumedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestException('No active OTP verification request found');
    }

    if (record.expiresAt <= new Date()) {
      throw new BadRequestException('OTP code has expired');
    }

    if (record.attempts >= record.maxAttempts) {
      throw new BadRequestException('Maximum OTP verification attempts exceeded');
    }

    const expectedInput = `${target}:${dto.purpose}:${dto.otp}`;
    const valid = this.tokenService.verifyTokenHash(record.otpHash, expectedInput);
    if (!valid) {
      await this.prisma.otpVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid OTP code');
    }

    if (dto.purpose === 'password_reset' && !dto.newPassword) {
      throw new BadRequestException('newPassword is required for password_reset');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.otpVerification.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      });

      if (record.userId) {
        if (dto.purpose === 'verify_email') {
          await tx.user.update({
            where: { id: record.userId },
            data: {
              emailVerified: true,
              status: UserStatus.ACTIVE,
            },
          });
        } else if (dto.purpose === 'password_reset' && dto.newPassword) {
          const passwordHash = await this.tokenService.hashPassword(dto.newPassword);
          await tx.user.update({
            where: { id: record.userId },
            data: { passwordHash },
          });
          await tx.userSession.updateMany({
            where: { userId: record.userId, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
      }
    });

    await this.audit.log({
      actorId: record.userId,
      action: `auth.otp_${dto.purpose}`,
      entityType: 'OtpVerification',
      entityId: record.id,
      ipAddress: meta.ipAddress,
      requestId: meta.requestId,
    });

    return { verified: true, purpose: dto.purpose };
  }

  async getMe(user: AuthenticatedUser, tenantContext?: TenantRequestContext) {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      isPlatformUser: user.isPlatformUser,
      status: user.status,
      activeTenantId: tenantContext?.tenantId ?? user.activeTenantId,
      activeBranchId: tenantContext?.branchId ?? null,
      roles: tenantContext?.roles ?? [],
      permissions: tenantContext?.permissions ?? [],
      assignments: user.assignments.map((a) => ({
        assignmentId: a.assignmentId,
        roleCode: a.roleCode,
        roleName: a.roleName,
        scope: a.scope,
        tenantId: a.tenantId,
        branchId: a.branchId,
      })),
    };
  }

  async listSessions(userId: string) {
    return this.prisma.userSession.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        deviceName: true,
        ipAddress: true,
        userAgent: true,
        expiresAt: true,
        createdAt: true,
      },
    });
  }

  async revokeSession(userId: string, sessionId: string) {
    const result = await this.prisma.userSession.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (result.count === 0) {
      throw new NotFoundException('Active session not found');
    }
    return { revoked: true };
  }

  private async createSessionAndTokens(
    user: { id: string; email: string; fullName: string; isPlatformUser: boolean },
    activeTenantId: string | null,
    meta: RequestMeta,
    deviceName?: string,
  ) {
    const sessionId = randomUUID();
    const access = this.tokenService.signAccessToken({
      sub: user.id,
      email: user.email,
      fullName: user.fullName,
      isPlatformUser: user.isPlatformUser,
      activeTenantId,
    });
    const refresh = this.tokenService.signRefreshToken({
      sub: user.id,
      sessionId,
    });

    await this.prisma.userSession.create({
      data: {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: this.tokenService.hashToken(refresh.token),
        deviceName: deviceName ?? null,
        ipAddress: meta.ipAddress ?? null,
        userAgent: meta.userAgent ?? null,
        expiresAt: refresh.expiresAt,
      },
    });

    return {
      accessToken: access.token,
      refreshToken: refresh.token,
      tokenType: 'Bearer',
      expiresIn: this.tokenService.getAccessTtlSeconds(),
    };
  }

  private async generateUniqueSlug(gymName: string): Promise<string> {
    const base =
      gymName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'fitflow-gym';

    const existing = await this.prisma.tenant.findUnique({ where: { slug: base } });
    if (!existing) {
      return base;
    }
    return `${base}-${randomUUID().slice(0, 6)}`;
  }
}
