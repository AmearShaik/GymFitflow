process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://fitflow:pass@localhost:5432/fitflow_test';
process.env.SKIP_DB_CONNECT_ON_BOOT = 'true';

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { RoleScope, TenantStatus, UserStatus } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { TokenService } from '../src/common/security/token.service';
import { PrismaService } from '../src/database/prisma.service';
import { configureApp } from '../src/main';
import { RedisService } from '../src/redis/redis.service';

describe('FitFlow SaaS Backend API (Integration)', () => {
  let app: INestApplication;
  let tokenService: TokenService;
  let ownerPasswordHash: string;

  const tenantApexId = '11111111-1111-4111-8111-111111111111';
  const tenantOtherId = '22222222-2222-4222-8222-222222222222';
  const ownerUserId = '33333333-3333-4333-8333-333333333333';
  const receptionUserId = '44444444-4444-4444-8444-444444444444';
  const branchId = '55555555-5555-4555-8555-555555555555';

  const storedSessions = new Map<
    string,
    {
      id: string;
      userId: string;
      refreshTokenHash: string;
      expiresAt: Date;
      revokedAt: Date | null;
      ipAddress: string | null;
      userAgent: string | null;
    }
  >();

  const mockPrisma = {
    ping: jest.fn().mockResolvedValue(true),
    $connect: jest.fn().mockResolvedValue(undefined),
    $disconnect: jest.fn().mockResolvedValue(undefined),
    saasPlan: {
      findMany: jest.fn().mockResolvedValue([
        { id: 'plan-1', code: 'STARTER', name: 'Starter', monthlyPrice: '79.00', isActive: true },
        { id: 'plan-2', code: 'GROWTH', name: 'Growth', monthlyPrice: '149.00', isActive: true },
      ]),
    },
    tenant: {
      findFirst: jest.fn(async ({ where }: { where: { id: string } }) => {
        if (where.id === tenantApexId) {
          return { id: tenantApexId, status: TenantStatus.ACTIVE };
        }
        if (where.id === tenantOtherId) {
          return { id: tenantOtherId, status: TenantStatus.ACTIVE };
        }
        return null;
      }),
    },
    user: {
      findFirst: jest.fn(async ({ where }: { where: { email?: string; id?: string } }) => {
        if (where.email === 'marcus@apexiron.example' || where.id === ownerUserId) {
          return {
            id: ownerUserId,
            email: 'marcus@apexiron.example',
            fullName: 'Marcus Vance',
            passwordHash: ownerPasswordHash,
            isPlatformUser: false,
            status: UserStatus.ACTIVE,
            deletedAt: null,
            roleAssignments: [
              {
                id: 'assign-owner',
                tenantId: tenantApexId,
                branchId: null,
                tenant: {
                  id: tenantApexId,
                  name: 'Apex Iron Athletics',
                  slug: 'apex-iron-athletics',
                  status: TenantStatus.ACTIVE,
                },
                branch: null,
                role: {
                  id: 'role-owner',
                  code: 'GYM_OWNER',
                  name: 'Gym Owner',
                  scope: RoleScope.TENANT,
                  rolePermissions: [
                    { permission: { code: 'members.read' } },
                    { permission: { code: 'branches.read' } },
                    { permission: { code: 'payments.refund' } },
                  ],
                },
              },
            ],
          };
        }
        if (where.id === receptionUserId) {
          return {
            id: receptionUserId,
            email: 'taylor@apexiron.example',
            fullName: 'Taylor Brooks',
            passwordHash: ownerPasswordHash,
            isPlatformUser: false,
            status: UserStatus.ACTIVE,
            deletedAt: null,
            roleAssignments: [
              {
                id: 'assign-rec',
                tenantId: tenantApexId,
                branchId,
                tenant: {
                  id: tenantApexId,
                  name: 'Apex Iron Athletics',
                  slug: 'apex-iron-athletics',
                  status: TenantStatus.ACTIVE,
                },
                branch: { id: branchId, code: 'DOWNTOWN', name: 'Downtown Flagship' },
                role: {
                  id: 'role-rec',
                  code: 'RECEPTIONIST',
                  name: 'Receptionist',
                  scope: RoleScope.TENANT,
                  rolePermissions: [
                    { permission: { code: 'members.read' } },
                    { permission: { code: 'attendance.checkin' } },
                  ],
                },
              },
            ],
          };
        }
        return null;
      }),
      update: jest.fn().mockResolvedValue({}),
    },
    userSession: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        storedSessions.set(data.id as string, {
          id: data.id as string,
          userId: data.userId as string,
          refreshTokenHash: data.refreshTokenHash as string,
          expiresAt: data.expiresAt as Date,
          revokedAt: null,
          ipAddress: (data.ipAddress as string) ?? null,
          userAgent: (data.userAgent as string) ?? null,
        });
        return data;
      }),
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => {
        const s = storedSessions.get(where.id);
        if (!s) return null;
        return {
          ...s,
          user: {
            id: ownerUserId,
            email: 'marcus@apexiron.example',
            fullName: 'Marcus Vance',
            isPlatformUser: false,
            status: UserStatus.ACTIVE,
            deletedAt: null,
            roleAssignments: [{ tenantId: tenantApexId, isActive: true }],
          },
        };
      }),
      update: jest.fn(async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const existing = storedSessions.get(where.id);
        if (existing) {
          storedSessions.set(where.id, { ...existing, ...data });
        }
        return existing;
      }),
      updateMany: jest.fn().mockResolvedValue({ count: 1 }),
    },
    member: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    },
    auditLog: {
      create: jest.fn().mockResolvedValue({}),
    },
  };

  const mockRedis = {
    ping: jest.fn().mockResolvedValue('PONG'),
    get: jest.fn().mockResolvedValue(null),
    setWithTtl: jest.fn().mockResolvedValue(true),
    del: jest.fn().mockResolvedValue(undefined),
    claimSingleUseNonce: jest.fn().mockResolvedValue(true),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .overrideProvider(RedisService)
      .useValue(mockRedis)
      .compile();

    app = moduleFixture.createNestApplication();
    await configureApp(app);
    await app.init();

    tokenService = app.get(TokenService);
    ownerPasswordHash = await tokenService.hashPassword('FitFlow@Dev2026!');
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /api/v1/health/live returns 200 and attaches x-request-id', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health/live').expect(200);
    expect(res.headers['x-request-id']).toBeDefined();
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
  });

  it('GET /api/v1/health/ready returns 200 when PostgreSQL and Redis are healthy', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health/ready').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.info.postgresql.status).toBe('up');
    expect(res.body.info.redis.status).toBe('up');
  });

  it('GET /api/v1/health/ready returns 503 when PostgreSQL check fails', async () => {
    mockPrisma.ping.mockRejectedValueOnce(new Error('DB down'));
    const res = await request(app.getHttpServer()).get('/api/v1/health/ready').expect(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('HTTP_ERROR');
  });

  it('GET /api/v1/unknown returns standardized 404 JSON envelope', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/unknown-route').expect(404);
    expect(res.body).toEqual({
      success: false,
      message: expect.any(String),
      error: {
        code: 'NOT_FOUND',
        details: [],
      },
    });
  });

  it('GET /api/v1/docs-json serves OpenAPI Swagger specification', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/docs-json').expect(200);
    expect(res.body.openapi).toBeDefined();
    expect(res.body.info.title).toBe('FitFlow Enterprise SaaS API');
  });

  it('GET /api/v1/platform/plans is public and returns active SaaS plans', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/platform/plans').expect(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
  });

  it('GET /api/v1/members rejects unauthenticated requests with 401', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/members').expect(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/auth/login + refresh + /me + tenant isolation + RBAC work end-to-end', async () => {
    const loginRes = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        email: 'marcus@apexiron.example',
        password: 'FitFlow@Dev2026!',
      })
      .expect(200);

    expect(loginRes.body.success).toBe(true);
    const { accessToken, refreshToken } = loginRes.body.data;
    expect(accessToken).toBeDefined();
    expect(refreshToken).toBeDefined();

    // Authenticated /auth/me
    const meRes = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(meRes.body.data.email).toBe('marcus@apexiron.example');
    expect(meRes.body.data.roles).toContain('GYM_OWNER');

    // Authorized tenant access
    await request(app.getHttpServer())
      .get('/api/v1/members')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantApexId)
      .expect(200);

    // Cross-tenant isolation enforcement -> 403
    await request(app.getHttpServer())
      .get('/api/v1/members')
      .set('Authorization', `Bearer ${accessToken}`)
      .set('X-Tenant-Id', tenantOtherId)
      .expect(403);

    // Platform-only route denied for non-platform Gym Owner -> 403
    await request(app.getHttpServer())
      .get('/api/v1/platform/tenants')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);

    // Refresh token rotation
    const refreshRes = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refreshToken })
      .expect(200);
    expect(refreshRes.body.data.accessToken).toBeDefined();
    expect(refreshRes.body.data.refreshToken).not.toBe(refreshToken);
  });

  it('enforces permission RBAC for Receptionist role', async () => {
    const { token } = tokenService.signAccessToken({
      sub: receptionUserId,
      email: 'taylor@apexiron.example',
      fullName: 'Taylor Brooks',
      isPlatformUser: false,
      activeTenantId: tenantApexId,
    });

    // Allowed: members.read
    await request(app.getHttpServer())
      .get('/api/v1/members')
      .set('Authorization', `Bearer ${token}`)
      .set('X-Tenant-Id', tenantApexId)
      .expect(200);

    // Denied: payments.refund -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/billing/payments/${branchId}/refund`)
      .set('Authorization', `Bearer ${token}`)
      .set('X-Tenant-Id', tenantApexId)
      .send({ reason: 'Unauthorized attempt' })
      .expect(403);
  });
});
