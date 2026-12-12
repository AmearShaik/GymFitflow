import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { RequirePermissions, TenantContext } from '@/common/decorators/auth.decorators';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications & Reminders')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('reminder-schedule')
  @RequirePermissions('members.read')
  @ApiOperation({
    summary: 'Preview automated -7d, -3d, -2d, -1d payment alert schedule for a member',
  })
  getReminderSchedule(
    @TenantContext() ctx: TenantRequestContext,
    @Query('memberName') memberName = 'Aarav Mehta',
    @Query('registeredPhone') registeredPhone = '+91 98450 10142',
    @Query('planName') planName = 'All-Access Elite',
    @Query('amountInr') amountInr = '3499',
    @Query('dueDateIso') dueDateIso = '2027-01-14',
  ) {
    return this.notificationsService.buildDueReminderSchedule(ctx, {
      memberName,
      registeredPhone,
      planName,
      amountInr: Number(amountInr) || 3499,
      dueDateIso,
    });
  }

  @Post('test-reminder')
  @RequirePermissions('members.read')
  @ApiOperation({
    summary: 'Simulate dispatching a -7d/-3d/-2d/-1d WhatsApp & SMS payment alert to registered mobile',
  })
  testReminder(
    @TenantContext() ctx: TenantRequestContext,
    @Body()
    body: {
      memberName: string;
      registeredPhone: string;
      planName: string;
      amountInr: number;
      daysBefore: number;
    },
  ) {
    return this.notificationsService.dispatchSimulatedReminder(ctx, body);
  }
}
