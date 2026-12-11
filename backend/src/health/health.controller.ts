import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '@/common/decorators/auth.decorators';
import {
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  HealthIndicatorResult,
  HealthIndicatorService,
} from '@nestjs/terminus';
import { SkipTransform } from '@/common/interceptors/response-transform.interceptor';
import { PrismaService } from '@/database/prisma.service';
import { RedisService } from '@/redis/redis.service';

@ApiTags('Health')
@Public()
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly healthIndicatorService: HealthIndicatorService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get('live')
  @SkipTransform()
  @ApiOperation({ summary: 'Liveness probe for container orchestration' })
  @ApiResponse({ status: 200, description: 'API process is alive' })
  liveness() {
    return {
      success: true,
      message: 'FitFlow API is alive',
      data: {
        status: 'ok',
        service: 'fitflow-api',
        uptimeSeconds: Math.round(process.uptime()),
      },
      meta: null,
    };
  }

  @Get('ready')
  @SkipTransform()
  @HealthCheck()
  @ApiOperation({ summary: 'Readiness probe verifying PostgreSQL and Redis connectivity' })
  @ApiResponse({ status: 200, description: 'PostgreSQL and Redis are healthy' })
  @ApiResponse({ status: 503, description: 'One or more dependencies are unavailable' })
  async readiness(): Promise<HealthCheckResult> {
    return this.health.check([
      () => this.checkPostgres(),
      () => this.checkRedis(),
    ]);
  }

  @Get()
  @SkipTransform()
  @HealthCheck()
  @ApiOperation({ summary: 'Default health check endpoint' })
  async check(): Promise<HealthCheckResult> {
    return this.readiness();
  }

  private async checkPostgres(): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check('postgresql');
    try {
      await this.prisma.ping();
      return indicator.up();
    } catch {
      return indicator.down({ message: 'PostgreSQL unreachable' });
    }
  }

  private async checkRedis(): Promise<HealthIndicatorResult> {
    const indicator = this.healthIndicatorService.check('redis');
    try {
      const pong = await this.redis.ping();
      if (pong === 'PONG') {
        return indicator.up();
      }
      return indicator.down({ message: 'Unexpected Redis ping response' });
    } catch {
      return indicator.down({ message: 'Redis unreachable' });
    }
  }
}

