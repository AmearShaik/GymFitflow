import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateCurrentTenantDto {
  @ApiPropertyOptional()
  @IsString()
  @MaxLength(150)
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(10)
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(64)
  @IsOptional()
  timezone?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  allowMultiBranchAccess?: boolean;

  @ApiPropertyOptional({ minimum: 15, maximum: 300 })
  @Type(() => Number)
  @IsInt()
  @Min(15)
  @Max(300)
  @IsOptional()
  qrTokenTtlSeconds?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 60 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(60)
  @IsOptional()
  gracePeriodDays?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 180 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(180)
  @IsOptional()
  freezeMaxDaysPerYear?: number;

  @ApiPropertyOptional({ minimum: 0, maximum: 50 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(50)
  @IsOptional()
  taxPercentage?: number;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  brandingConfig?: Record<string, unknown>;
}
