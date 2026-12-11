import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  RequirePermissions,
  TenantContext,
} from '@/common/decorators/auth.decorators';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { AttendanceService } from './attendance.service';
import {
  CheckInDto,
  CheckOutDto,
  GenerateQrTokenDto,
  ListAttendanceQueryDto,
} from './dto/attendance.dto';

@ApiTags('Attendance')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('qr-token')
  @RequirePermissions('attendance.read')
  @ApiOperation({ summary: 'Generate short-lived signed QR token for member check-in' })
  generateQrToken(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: GenerateQrTokenDto,
  ) {
    return this.attendanceService.generateQrToken(ctx, dto, user);
  }

  @Post('check-in')
  @RequirePermissions('attendance.checkin')
  @ApiOperation({ summary: 'Check in a member via dynamic QR token, memberId, or memberCode' })
  checkIn(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CheckInDto,
  ) {
    return this.attendanceService.checkIn(ctx, dto, user.id);
  }

  @Post('check-out')
  @RequirePermissions('attendance.checkin')
  @ApiOperation({ summary: 'Check out an active member visit' })
  checkOut(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CheckOutDto,
  ) {
    return this.attendanceService.checkOut(ctx, dto, user.id);
  }

  @Get()
  @RequirePermissions('attendance.read')
  @ApiOperation({ summary: 'List member attendance logs for authorized branches' })
  listAttendance(
    @TenantContext() ctx: TenantRequestContext,
    @Query() query: ListAttendanceQueryDto,
  ) {
    return this.attendanceService.listAttendance(ctx, query);
  }

  @Get('occupancy')
  @RequirePermissions('attendance.read')
  @ApiOperation({ summary: 'Get real-time occupancy and capacity utilization per branch' })
  getOccupancy(@TenantContext() ctx: TenantRequestContext) {
    return this.attendanceService.getBranchOccupancy(ctx);
  }
}
