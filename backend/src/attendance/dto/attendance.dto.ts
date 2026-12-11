import { ApiPropertyOptional } from '@nestjs/swagger';
import { AttendanceStatus, EntryMethod } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '@/common/dto/pagination.dto';

export class GenerateQrTokenDto {
  @ApiPropertyOptional({ description: 'Member UUID (optional when authenticated as a member)' })
  @IsUUID()
  @IsOptional()
  memberId?: string;
}

export class CheckInDto {
  @ApiPropertyOptional({ description: 'Dynamic signed QR token' })
  @IsString()
  @IsOptional()
  qrToken?: string;

  @ApiPropertyOptional({ description: 'Member UUID (for desk check-in)' })
  @IsUUID()
  @IsOptional()
  memberId?: string;

  @ApiPropertyOptional({ example: 'FF-1042', description: 'Member code (for desk check-in)' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  memberCode?: string;

  @ApiPropertyOptional({ description: 'Branch UUID (defaults to context or home branch)' })
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ enum: EntryMethod })
  @IsEnum(EntryMethod)
  @IsOptional()
  entryMethod?: EntryMethod;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(255)
  @IsOptional()
  notes?: string;
}

export class CheckOutDto {
  @ApiPropertyOptional({ description: 'AttendanceLog UUID' })
  @IsUUID()
  @IsOptional()
  attendanceId?: string;

  @ApiPropertyOptional({ description: 'Member UUID' })
  @IsUUID()
  @IsOptional()
  memberId?: string;

  @ApiPropertyOptional({ example: 'FF-1042' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  memberCode?: string;
}

export class ListAttendanceQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  memberId?: string;

  @ApiPropertyOptional({ enum: AttendanceStatus })
  @IsEnum(AttendanceStatus)
  @IsOptional()
  status?: AttendanceStatus;
}
