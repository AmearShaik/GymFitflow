import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  PlatformOnly,
  Public,
  RequirePermissions,
} from '@/common/decorators/auth.decorators';
import { PaginationQueryDto } from '@/common/dto/pagination.dto';
import { AuthenticatedUser } from '@/common/types/auth-context.types';
import {
  CreateSaasPlanDto,
  ListTenantsQueryDto,
  UpdateSaasPlanDto,
  UpdateTenantStatusDto,
} from './dto/platform.dto';
import { PlatformService } from './platform.service';

@ApiTags('Platform')
@Controller('platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Get('plans')
  @Public()
  @ApiOperation({ summary: 'List active SaaS subscription plans' })
  listPublicPlans() {
    return this.platformService.listPublicPlans();
  }

  @Post('plans')
  @PlatformOnly()
  @RequirePermissions('platform.plans.manage')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Create a new SaaS subscription plan (Super Admin)' })
  createPlan(@Body() dto: CreateSaasPlanDto, @CurrentUser() user: AuthenticatedUser) {
    return this.platformService.createPlan(dto, user.id);
  }

  @Patch('plans/:id')
  @PlatformOnly()
  @RequirePermissions('platform.plans.manage')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Update an existing SaaS subscription plan (Super Admin)' })
  updatePlan(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateSaasPlanDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.platformService.updatePlan(id, dto, user.id);
  }

  @Get('overview')
  @PlatformOnly()
  @RequirePermissions('platform.tenants.read')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get platform-wide KPIs and MRR summary' })
  getOverview() {
    return this.platformService.getOverview();
  }

  @Get('tenants')
  @PlatformOnly()
  @RequirePermissions('platform.tenants.read')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List all gym tenants with subscription and usage counts' })
  listTenants(@Query() query: ListTenantsQueryDto) {
    return this.platformService.listTenants(query);
  }

  @Get('tenants/:id')
  @PlatformOnly()
  @RequirePermissions('platform.tenants.read')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Get detailed view of a specific gym tenant' })
  getTenant(@Param('id', ParseUUIDPipe) id: string) {
    return this.platformService.getTenant(id);
  }

  @Patch('tenants/:id/status')
  @PlatformOnly()
  @RequirePermissions('platform.tenants.manage')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Activate, suspend, or deactivate a gym tenant' })
  updateTenantStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTenantStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.platformService.updateTenantStatus(id, dto, user.id);
  }

  @Get('audit-logs')
  @PlatformOnly()
  @RequirePermissions('platform.tenants.read')
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'List platform-wide audit logs' })
  listAuditLogs(@Query() query: PaginationQueryDto) {
    return this.platformService.listAuditLogs(query);
  }
}
