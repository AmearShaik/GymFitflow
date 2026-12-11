import { TerminusModule } from '@nestjs/terminus';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/redis/redis.service';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;
  let prismaService: { ping: jest.Mock };
  let redisService: { ping: jest.Mock };

  beforeEach(async () => {
    prismaService = { ping: jest.fn().mockResolvedValue(true) };
    redisService = { ping: jest.fn().mockResolvedValue('PONG') };

    const module: TestingModule = await Test.createTestingModule({
      imports: [TerminusModule],
      controllers: [HealthController],
      providers: [
        { provide: PrismaService, useValue: prismaService },
        { provide: RedisService, useValue: redisService },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
  });

  it('returns ok on liveness endpoint', () => {
    const res = controller.liveness();
    expect(res.success).toBe(true);
    expect(res.data.status).toBe('ok');
    expect(res.data.service).toBe('fitflow-api');
  });

  it('reports healthy readiness when PostgreSQL and Redis succeed', async () => {
    const res = await controller.readiness();
    expect(res.status).toBe('ok');
    expect(res.info?.postgresql?.status).toBe('up');
    expect(res.info?.redis?.status).toBe('up');
  });

  it('throws ServiceUnavailable when Redis ping fails', async () => {
    redisService.ping.mockRejectedValueOnce(new Error('ECONNREFUSED'));
    await expect(controller.readiness()).rejects.toThrow();
  });
});

