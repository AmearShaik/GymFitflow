import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MembershipStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '@/common/dto/pagination.dto';

export class ListMembersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: MembershipStatus })
  @IsEnum(MembershipStatus)
  @IsOptional()
  status?: MembershipStatus;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  branchId?: string;
}

export class CreateMemberDto {
  @ApiProperty({ example: 'Alex Rivera' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  fullName!: string;

  @ApiProperty({ example: 'alex.rivera@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+919845010142' })
  @IsString()
  @MaxLength(40)
  phone!: string;

  @ApiProperty({ description: 'Home branch UUID' })
  @IsUUID()
  homeBranchId!: string;

  @ApiPropertyOptional({ example: 'FF-1099' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  memberCode?: string;

  @ApiPropertyOptional({ example: 'Lean Muscle & Conditioning' })
  @IsString()
  @MaxLength(200)
  @IsOptional()
  goal?: string;

  @ApiPropertyOptional({ example: 78.4 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(20)
  @Max(400)
  @IsOptional()
  weightKg?: number;

  @ApiPropertyOptional({ example: 14.2 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(2)
  @Max(70)
  @IsOptional()
  bodyFatPct?: number;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(24)
  @IsOptional()
  gender?: string;

  @ApiPropertyOptional({ example: '1996-05-12' })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(200)
  @IsOptional()
  emergencyContact?: string;

  @ApiPropertyOptional({ description: 'Optional initial membership plan UUID' })
  @IsUUID()
  @IsOptional()
  planId?: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;
}

export class UpdateMemberDto {
  @ApiPropertyOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  @IsOptional()
  fullName?: string;

  @ApiPropertyOptional()
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  homeBranchId?: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(200)
  @IsOptional()
  goal?: string;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(20)
  @Max(400)
  @IsOptional()
  weightKg?: number;

  @ApiPropertyOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(2)
  @Max(70)
  @IsOptional()
  bodyFatPct?: number;

  @ApiPropertyOptional({ enum: MembershipStatus })
  @IsEnum(MembershipStatus)
  @IsOptional()
  status?: MembershipStatus;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;
}

export class AssignMemberPlanDto {
  @ApiProperty({ description: 'MembershipPlan UUID' })
  @IsUUID()
  planId!: string;

  @ApiPropertyOptional({ description: 'Branch UUID where subscription is sold' })
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  autoRenew?: boolean;
}
