import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiSecurity, ApiTags } from '@nestjs/swagger';
import {
  CurrentUser,
  RequirePermissions,
  TenantContext,
} from '@/common/decorators/auth.decorators';
import {
  AuthenticatedUser,
  TenantRequestContext,
} from '@/common/types/auth-context.types';
import {
  CreateMembershipPlanDto,
  UpdateMembershipPlanDto,
} from './dto/membership-plans.dto';
import { MembershipPlansService } from './membership-plans.service';

@ApiTags('Membership Plans')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('membership-plans')
export class MembershipPlansController {
  constructor(private readonly plansService: MembershipPlansService) {}

  @Get()
  @RequirePermissions('members.read')
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  @ApiOperation({ summary: 'List membership plans for the active gym tenant' })
  listPlans(
    @TenantContext() ctx: TenantRequestContext,
    @Query('includeInactive') includeInactive?: string,
  ) {
    return this.plansService.listPlans(ctx.tenantId!, includeInactive === 'true');
  }

  @Post()
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Create a new gym membership plan' })
  createPlan(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMembershipPlanDto,
  ) {
    return this.plansService.createPlan(ctx.tenantId!, dto, user.id);
  }

  @Patch(':id')
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Update a membership plan' })
  updatePlan(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMembershipPlanDto,
  ) {
    return this.plansService.updatePlan(ctx.tenantId!, id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Archive/soft-delete a membership plan' })
  deletePlan(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.plansService.deletePlan(ctx.tenantId!, id, user.id);
  }
}
