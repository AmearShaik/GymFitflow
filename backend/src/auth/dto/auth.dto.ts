import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterGymDto {
  @ApiProperty({ example: 'Marcus Vance' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  ownerName!: string;

  @ApiProperty({ example: 'Apex Iron Athletics' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  gymName!: string;

  @ApiProperty({ example: 'Bengaluru, KA' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  city!: string;

  @ApiProperty({ example: 'marcus@apexiron.example' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'FitFlow@Dev2026!', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiPropertyOptional({ example: '+919845010100' })
  @IsString()
  @MaxLength(40)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({
    enum: ['STARTER', 'GROWTH', 'PROFESSIONAL', 'ENTERPRISE'],
    default: 'GROWTH',
  })
  @IsIn(['STARTER', 'GROWTH', 'PROFESSIONAL', 'ENTERPRISE'])
  @IsOptional()
  planCode?: 'STARTER' | 'GROWTH' | 'PROFESSIONAL' | 'ENTERPRISE';

  @ApiPropertyOptional({ example: 'INR', default: 'INR' })
  @IsString()
  @MaxLength(10)
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional({ example: 'Asia/Kolkata', default: 'Asia/Kolkata' })
  @IsString()
  @MaxLength(64)
  @IsOptional()
  timezone?: string;
}

export class LoginDto {
  @ApiProperty({ example: 'marcus@apexiron.example' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'FitFlow@Dev2026!' })
  @IsString()
  @MinLength(1)
  password!: string;

  @ApiPropertyOptional({ description: 'Optional preferred tenant UUID' })
  @IsUUID()
  @IsOptional()
  tenantId?: string;

  @ApiPropertyOptional({ example: 'Chrome on Windows' })
  @IsString()
  @MaxLength(120)
  @IsOptional()
  deviceName?: string;
}

export class RefreshTokenDto {
  @ApiProperty()
  @IsString()
  @MinLength(10)
  refreshToken!: string;
}

export class LogoutDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  refreshToken?: string;
}

export class RequestOtpDto {
  @ApiProperty({ example: 'marcus@apexiron.example' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  target!: string;

  @ApiProperty({ enum: ['email', 'sms'], default: 'email' })
  @IsIn(['email', 'sms'])
  channel!: 'email' | 'sms';

  @ApiProperty({ enum: ['verify_email', 'password_reset'], default: 'verify_email' })
  @IsIn(['verify_email', 'password_reset'])
  purpose!: 'verify_email' | 'password_reset';
}

export class VerifyOtpDto {
  @ApiProperty({ example: 'marcus@apexiron.example' })
  @IsString()
  @MinLength(3)
  @MaxLength(255)
  target!: string;

  @ApiProperty({ enum: ['verify_email', 'password_reset'] })
  @IsIn(['verify_email', 'password_reset'])
  purpose!: 'verify_email' | 'password_reset';

  @ApiProperty({ example: '123456' })
  @IsString()
  @Length(6, 6)
  otp!: string;

  @ApiPropertyOptional({ description: 'Required when purpose is password_reset', minLength: 8 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  @IsOptional()
  newPassword?: string;
}
