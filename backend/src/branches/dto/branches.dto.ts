import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BranchStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateBranchDto {
  @ApiProperty({ example: 'EASTSIDE' })
  @IsString()
  @MaxLength(40)
  code!: string;

  @ApiProperty({ example: 'Eastside Performance Club' })
  @IsString()
  @MaxLength(150)
  name!: string;

  @ApiProperty({ example: 'Bengaluru, KA' })
  @IsString()
  @MaxLength(100)
  city!: string;

  @ApiPropertyOptional({ example: '100 Feet Road, Indiranagar' })
  @IsString()
  @MaxLength(255)
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: '+919845010155' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ default: 150, minimum: 10, maximum: 5000 })
  @Type(() => Number)
  @IsInt()
  @Min(10)
  @Max(5000)
  @IsOptional()
  maxCapacity?: number;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  gateIntegration?: boolean;

  @ApiPropertyOptional({ default: 180, minimum: 15, maximum: 720 })
  @Type(() => Number)
  @IsInt()
  @Min(15)
  @Max(720)
  @IsOptional()
  autoCheckoutMins?: number;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  openingHours?: Record<string, unknown>;
}

export class UpdateBranchDto {
  @ApiPropertyOptional()
  @IsString()
  @MaxLength(150)
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(100)
  @IsOptional()
  city?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(255)
  @IsOptional()
  address?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @Min(10)
  @Max(5000)
  @IsOptional()
  maxCapacity?: number;

  @ApiPropertyOptional({ enum: BranchStatus })
  @IsEnum(BranchStatus)
  @IsOptional()
  status?: BranchStatus;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  gateIntegration?: boolean;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsInt()
  @Min(15)
  @Max(720)
  @IsOptional()
  autoCheckoutMins?: number;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  openingHours?: Record<string, unknown>;
}
