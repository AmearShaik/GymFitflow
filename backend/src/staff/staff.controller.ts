import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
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
import { CreateStaffDto, UpdateStaffRoleDto } from './dto/staff.dto';
import { StaffService } from './staff.service';

@ApiTags('Staff & RBAC')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('staff')
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Get('roles')
  @RequirePermissions('staff.manage')
  @ApiOperation({ summary: 'List available tenant roles and their permission sets' })
  listRoles(@TenantContext() ctx: TenantRequestContext) {
    return this.staffService.listTenantRoles(ctx.tenantId!);
  }

  @Get()
  @RequirePermissions('staff.manage')
  @ApiOperation({ summary: 'List active staff members and role assignments in tenant' })
  listStaff(@TenantContext() ctx: TenantRequestContext) {
    return this.staffService.listStaff(ctx.tenantId!);
  }

  @Post()
  @RequirePermissions('staff.manage')
  @ApiOperation({ summary: 'Create or assign a staff user to a role and optional branch' })
  createStaff(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateStaffDto,
  ) {
    return this.staffService.createOrAssignStaff(ctx.tenantId!, dto, user.id);
  }

  @Patch(':userId/roles')
  @RequirePermissions('staff.manage')
  @ApiOperation({ summary: 'Update a staff member role or branch scope' })
  updateRole(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: UpdateStaffRoleDto,
  ) {
    return this.staffService.updateStaffRole(ctx.tenantId!, userId, dto, user.id);
  }

  @Delete(':userId')
  @RequirePermissions('staff.manage')
  @ApiOperation({ summary: 'Deactivate a staff member access in the active tenant' })
  deactivateStaff(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.staffService.deactivateStaff(ctx.tenantId!, userId, user.id);
  }
}
