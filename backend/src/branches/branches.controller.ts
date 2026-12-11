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
import { BranchesService } from './branches.service';
import { CreateBranchDto, UpdateBranchDto } from './dto/branches.dto';

@ApiTags('Branches')
@ApiBearerAuth('access-token')
@ApiSecurity('tenant-context')
@Controller('branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  @Get()
  @RequirePermissions('branches.read')
  @ApiOperation({ summary: 'List authorized branches for the active tenant' })
  listBranches(@TenantContext() ctx: TenantRequestContext) {
    return this.branchesService.listBranches(ctx);
  }

  @Get(':id')
  @RequirePermissions('branches.read')
  @ApiOperation({ summary: 'Get branch details, settings, and live occupancy' })
  getBranch(
    @TenantContext() ctx: TenantRequestContext,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.branchesService.getBranch(ctx, id);
  }

  @Post()
  @RequirePermissions('branches.manage')
  @ApiOperation({ summary: 'Create a new gym branch (enforces SaaS plan branch limit)' })
  createBranch(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBranchDto,
  ) {
    return this.branchesService.createBranch(ctx.tenantId!, dto, user.id);
  }

  @Patch(':id')
  @RequirePermissions('branches.manage')
  @ApiOperation({ summary: 'Update branch profile and operational settings' })
  updateBranch(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBranchDto,
  ) {
    return this.branchesService.updateBranch(ctx.tenantId!, id, dto, user.id);
  }

  @Delete(':id')
  @RequirePermissions('branches.manage')
  @ApiOperation({ summary: 'Soft-delete a branch' })
  deleteBranch(
    @TenantContext() ctx: TenantRequestContext,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.branchesService.deleteBranch(ctx.tenantId!, id, user.id);
  }
}
