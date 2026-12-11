import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { RequirePermissions, TenantContext } from '@/common/decorators/auth.decorators';
import { TenantRequestContext } from '@/common/types/auth-context.types';
import { ReportsService } from './reports.service';

@ApiTags('Reports')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('owner-overview')
  @RequirePermissions('reports.view')
  @ApiOperation({ summary: 'Get Gym Owner financial, membership, and branch KPIs' })
  getOwnerOverview(@TenantContext() ctx: TenantRequestContext) {
    return this.reportsService.getOwnerOverview(ctx);
  }

  @Get('reception-overview')
  @RequirePermissions('attendance.read')
  @ApiOperation({ summary: 'Get Reception Desk live check-ins, expiring members, and pending dues' })
  getReceptionOverview(@TenantContext() ctx: TenantRequestContext) {
    return this.reportsService.getReceptionOverview(ctx);
  }
}
