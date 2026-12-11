import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import {
  CurrentUser,
  Public,
  SkipTenantCheck,
  TenantContext,
} from '@/common/decorators/auth.decorators';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { AuthService, RequestMeta } from './auth.service';
import {
  LoginDto,
  LogoutDto,
  RefreshTokenDto,
  RegisterGymDto,
  RequestOtpDto,
  VerifyOtpDto,
} from './dto/auth.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register-gym')
  @Public()
  @ApiOperation({ summary: 'Self-service gym tenant registration & owner onboarding' })
  registerGym(@Body() dto: RegisterGymDto, @Req() req: Request) {
    return this.authService.registerGym(dto, this.extractMeta(req));
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and issue JWT access + refresh tokens' })
  login(@Body() dto: LoginDto, @Req() req: Request) {
    return this.authService.login(dto, this.extractMeta(req));
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token and issue a new token pair' })
  refresh(@Body() dto: RefreshTokenDto, @Req() req: Request) {
    return this.authService.refresh(dto, this.extractMeta(req));
  }

  @Post('otp/request')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request OTP code for email verification or password reset' })
  requestOtp(@Body() dto: RequestOtpDto) {
    return this.authService.requestOtp(dto);
  }

  @Post('otp/verify')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify OTP code and activate account or reset password' })
  verifyOtp(@Body() dto: VerifyOtpDto, @Req() req: Request) {
    return this.authService.verifyOtp(dto, this.extractMeta(req));
  }

  @Post('logout')
  @SkipTenantCheck()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Revoke current access token and optional refresh session' })
  logout(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LogoutDto,
    @Req() req: Request,
  ) {
    return this.authService.logout(user, dto, this.extractMeta(req));
  }

  @Post('logout-all')
  @SkipTenantCheck()
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Revoke all active refresh sessions for the current user' })
  logoutAll(@CurrentUser() user: AuthenticatedUser, @Req() req: Request) {
    return this.authService.logoutAll(user, this.extractMeta(req));
  }

  @Get('me')
  @SkipTenantCheck()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Retrieve authenticated user profile, roles, and permissions' })
  me(
    @CurrentUser() user: AuthenticatedUser,
    @TenantContext() tenantContext?: TenantRequestContext,
  ) {
    return this.authService.getMe(user, tenantContext);
  }

  @Get('sessions')
  @SkipTenantCheck()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List active sessions for the current user' })
  sessions(@CurrentUser() user: AuthenticatedUser) {
    return this.authService.listSessions(user.id);
  }

  @Delete('sessions/:id')
  @SkipTenantCheck()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Revoke a specific session by ID' })
  revokeSession(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.authService.revokeSession(user.id, id);
  }

  private extractMeta(req: Request): RequestMeta {
    return {
      ipAddress: req.ip ?? null,
      userAgent: req.headers['user-agent'] ?? null,
      requestId: (req.headers['x-request-id'] as string) ?? null,
    };
  }
}
