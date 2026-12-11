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
import {
  AssignMemberPlanDto,
  CreateMemberDto,
  ListMembersQueryDto,
  UpdateMemberDto,
} from './dto/members.dto';
import { MembersService } from './members.service';

@ApiTags('Members')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Get()
  @RequirePermissions('members.read')
  @ApiOperation({ summary: 'List gym members with filtering, search, and pagination' })
  listMembers(
    @TenantContext() ctx: TenantRequestContext,
    @Query() query: ListMembersQueryDto,
  ) {
    return this.membersService.listMembers(ctx, query);
  }

  @Get(':id')
  @RequirePermissions('members.read')
  @ApiOperation({ summary: 'Get member profile, subscriptions, attendance, and pending balance' })
  getMember(
    @TenantContext() ctx: TenantRequestContext,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.membersService.getMember(ctx, id);
  }

  @Post()
  @RequirePermissions('members.create')
  @ApiOperation({ summary: 'Register a new gym member and optional initial subscription' })
  createMember(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMemberDto,
  ) {
    return this.membersService.createMember(ctx, dto, user.id);
  }

  @Patch(':id')
  @RequirePermissions('members.update')
  @ApiOperation({ summary: 'Update member profile, branch, or fitness metrics' })
  updateMember(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMemberDto,
  ) {
    return this.membersService.updateMember(ctx, id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions('members.delete')
  @ApiOperation({ summary: 'Suspend and soft-delete a gym member' })
  deleteMember(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.membersService.deleteMember(ctx, id, user.id);
  }

  @Post(':id/subscriptions')
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Assign or renew a membership plan and generate invoice' })
  assignPlan(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignMemberPlanDto,
  ) {
    return this.membersService.assignPlan(ctx, id, dto, user.id);
  }

  @Post(':id/freeze')
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Freeze active member subscription' })
  freeze(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.membersService.freezeMembership(ctx, id, user.id);
  }

  @Post(':id/unfreeze')
  @RequirePermissions('memberships.manage')
  @ApiOperation({ summary: 'Unfreeze member subscription and extend expiry date' })
  unfreeze(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.membersService.unfreezeMembership(ctx, id, user.id);
  }
}
