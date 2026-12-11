import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  validateSync,
} from 'class-validator';

export enum NodeEnv {
  Development = 'development',
  Test = 'test',
  Staging = 'staging',
  Production = 'production',
}

export class EnvironmentVariables {
  @IsEnum(NodeEnv)
  @IsOptional()
  NODE_ENV: NodeEnv = NodeEnv.Development;

  @IsString()
  @IsOptional()
  APP_NAME = 'FitFlow API';

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT = 4000;

  @IsString()
  @IsOptional()
  API_PREFIX = 'api/v1';

  @IsString()
  @IsOptional()
  CORS_ORIGINS = 'http://localhost:3000';

  @IsBoolean()
  @IsOptional()
  SWAGGER_ENABLED = true;

  @IsString()
  @IsOptional()
  LOG_LEVEL = 'info';

  @IsString()
  DATABASE_URL!: string;

  @IsString()
  @IsOptional()
  REDIS_HOST = 'localhost';

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  REDIS_PORT = 6379;

  @IsString()
  @IsOptional()
  REDIS_PASSWORD?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  REDIS_DB = 0;

  @IsString()
  @IsOptional()
  REDIS_KEY_PREFIX = 'fitflow:';

  @IsString()
  @IsOptional()
  JWT_ACCESS_SECRET = 'dev-access-secret-override-in-production';

  @IsString()
  @IsOptional()
  JWT_REFRESH_SECRET = 'dev-refresh-secret-override-in-production';

  @IsString()
  @IsOptional()
  JWT_ACCESS_TTL = '15m';

  @IsString()
  @IsOptional()
  JWT_REFRESH_TTL = '7d';

  @IsInt()
  @Min(30)
  @Max(3600)
  @IsOptional()
  OTP_TTL_SECONDS = 300;

  @IsString()
  @IsOptional()
  BCRYPT_OR_ARGON_PEPPER = 'dev-pepper-override-in-production';

  @IsInt()
  @Min(1)
  @IsOptional()
  THROTTLE_TTL_SECONDS = 60;

  @IsInt()
  @Min(1)
  @IsOptional()
  THROTTLE_LIMIT = 120;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const transformed = plainToInstance(
    EnvironmentVariables,
    {
      ...config,
      PORT: config.PORT ? Number(config.PORT) : 4000,
      REDIS_PORT: config.REDIS_PORT ? Number(config.REDIS_PORT) : 6379,
      REDIS_DB: config.REDIS_DB ? Number(config.REDIS_DB) : 0,
      THROTTLE_TTL_SECONDS: config.THROTTLE_TTL_SECONDS
        ? Number(config.THROTTLE_TTL_SECONDS)
        : 60,
      THROTTLE_LIMIT: config.THROTTLE_LIMIT ? Number(config.THROTTLE_LIMIT) : 120,
      OTP_TTL_SECONDS: config.OTP_TTL_SECONDS ? Number(config.OTP_TTL_SECONDS) : 300,
      SWAGGER_ENABLED:
        config.SWAGGER_ENABLED === undefined
          ? true
          : config.SWAGGER_ENABLED === 'true' || config.SWAGGER_ENABLED === true,
    },
    { enableImplicitConversion: true },
  );

  const errors = validateSync(transformed, { skipMissingProperties: false });
  if (errors.length > 0) {
    throw new Error(`Environment configuration validation failed: ${errors.toString()}`);
  }
  return transformed;
}

