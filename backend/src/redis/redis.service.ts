import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly client: Redis;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('REDIS_HOST', 'localhost');
    const port = this.configService.get<number>('REDIS_PORT', 6379);
    const password = this.configService.get<string>('REDIS_PASSWORD');
    const db = this.configService.get<number>('REDIS_DB', 0);
    const keyPrefix = this.configService.get<string>('REDIS_KEY_PREFIX', 'fitflow:');

    this.client = new Redis({
      host,
      port,
      password: password || undefined,
      db,
      keyPrefix,
      lazyConnect: true,
      maxRetriesPerRequest: 2,
      retryStrategy: (times) => {
        if (times > 3) return null;
        return Math.min(times * 200, 1000);
      },
    });

    this.client.on('error', (err) => {
      this.logger.warn(`Redis connection warning: ${err.message}`);
    });
  }

  getClient(): Redis {
    return this.client;
  }

  async ping(): Promise<string> {
    if (this.client.status === 'wait') {
      await this.client.connect();
    }
    return this.client.ping();
  }

  async setWithTtl(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      }
      await this.client.set(key, value, 'EX', Math.max(1, Math.floor(ttlSeconds)));
      return true;
    } catch (err) {
      this.logger.warn(`Redis setWithTtl skipped (${key}): ${err instanceof Error ? err.message : String(err)}`);
      return false;
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      }
      return await this.client.get(key);
    } catch (err) {
      this.logger.warn(`Redis get skipped (${key}): ${err instanceof Error ? err.message : String(err)}`);
      return null;
    }
  }

  async del(key: string): Promise<void> {
    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      }
      await this.client.del(key);
    } catch (err) {
      this.logger.warn(`Redis del skipped (${key}): ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  /**
   * Atomically claims a single-use nonce with NX + EX.
   * Returns true if claimed (or if Redis is offline in degraded mode, returns true when fallbackAllow=true).
   */
  async claimSingleUseNonce(
    key: string,
    ttlSeconds: number,
    fallbackAllow = true,
  ): Promise<boolean> {
    try {
      if (this.client.status === 'wait') {
        await this.client.connect();
      }
      const result = await this.client.set(key, '1', 'EX', Math.max(1, ttlSeconds), 'NX');
      return result === 'OK';
    } catch (err) {
      this.logger.warn(
        `Redis claimSingleUseNonce degraded (${key}): ${err instanceof Error ? err.message : String(err)}`,
      );
      return fallbackAllow;
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.client.status !== 'end') {
      await this.client.quit().catch(() => {
        this.client.disconnect();
      });
    }
  }
}

