import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateStaffDto {
  @ApiProperty({ example: 'Samira Haddad' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  fullName!: string;

  @ApiProperty({ example: 'samira.h@apexiron.example' })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({ example: '+919845010191' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({
    description: 'Password for new staff account (required if creating a brand new user)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @IsOptional()
  password?: string;

  @ApiProperty({
    example: 'RECEPTIONIST',
    description: 'Tenant-scoped role code (e.g. BRANCH_MANAGER, RECEPTIONIST, TRAINER, ACCOUNTANT)',
  })
  @IsString()
  @MaxLength(60)
  roleCode!: string;

  @ApiPropertyOptional({ description: 'Optional branch UUID to restrict staff access' })
  @IsUUID()
  @IsOptional()
  branchId?: string | null;
}

export class UpdateStaffRoleDto {
  @ApiProperty({ example: 'BRANCH_MANAGER' })
  @IsString()
  @MaxLength(60)
  roleCode!: string;

  @ApiPropertyOptional({ nullable: true })
  @IsUUID()
  @IsOptional()
  branchId?: string | null;
}
