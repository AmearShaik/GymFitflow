import { Body, Controller, Get, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  RequirePermissions,
  TenantContext,
} from '@/common/decorators/auth.decorators';
import { PaginationQueryDto } from '@/common/dto/pagination.dto';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import { UpdateCurrentTenantDto } from './dto/tenants.dto';
import { TenantsService } from './tenants.service';

@ApiTags('Tenants')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Get('current')
  @ApiOperation({ summary: 'Get active gym tenant profile, settings, and SaaS plan limits' })
  getCurrentTenant(@TenantContext() ctx: TenantRequestContext) {
    return this.tenantsService.getCurrentTenant(ctx.tenantId!);
  }

  @Patch('current')
  @RequirePermissions('settings.manage')
  @ApiOperation({ summary: 'Update active gym tenant profile and settings' })
  updateCurrentTenant(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateCurrentTenantDto,
  ) {
    return this.tenantsService.updateCurrentTenant(ctx.tenantId!, dto, user.id);
  }

  @Get('current/audit-logs')
  @RequirePermissions('settings.manage')
  @ApiOperation({ summary: 'List audit logs scoped to the current tenant' })
  listAuditLogs(
    @TenantContext() ctx: TenantRequestContext,
    @Query() query: PaginationQueryDto,
  ) {
    return this.tenantsService.listTenantAuditLogs(ctx.tenantId!, query);
  }
}
