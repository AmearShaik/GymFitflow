import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RoleScope, UserStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { AuditService } from '@/audit/audit.service';
import { SYSTEM_ROLES } from '@/common/constants/app.constants';
import { TokenService } from '@/common/security/token.service';
import { PrismaService } from '@/database/prisma.service';
import { CreateStaffDto, UpdateStaffRoleDto } from './dto/staff.dto';

@Injectable()
export class StaffService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly audit: AuditService,
  ) {}

  async listTenantRoles(tenantId: string) {
    return this.prisma.role.findMany({
      where: {
        scope: RoleScope.TENANT,
        OR: [{ tenantId: null }, { tenantId }],
      },
      include: {
        rolePermissions: {
          include: { permission: { select: { code: true, module: true, description: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async listStaff(tenantId: string) {
    const assignments = await this.prisma.userRoleAssignment.findMany({
      where: {
        tenantId,
        isActive: true,
        role: {
          code: { not: SYSTEM_ROLES.MEMBER },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
            fullName: true,
            status: true,
            lastLoginAt: true,
          },
        },
        role: { select: { id: true, code: true, name: true } },
        branch: { select: { id: true, code: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return assignments.map((a) => ({
      assignmentId: a.id,
      user: a.user,
      role: a.role,
      branch: a.branch,
      assignedAt: a.createdAt,
    }));
  }

  async createOrAssignStaff(tenantId: string, dto: CreateStaffDto, actorId: string) {
    const email = dto.email.trim().toLowerCase();
    const roleCode = dto.roleCode.trim().toUpperCase();

    const role = await this.prisma.role.findFirst({
      where: {
        code: roleCode,
        scope: RoleScope.TENANT,
        OR: [{ tenantId: null }, { tenantId }],
      },
    });
    if (!role) {
      throw new NotFoundException(`Tenant role '${roleCode}' not found`);
    }

    if (dto.branchId) {
      const branch = await this.prisma.branch.findFirst({
        where: { id: dto.branchId, tenantId, deletedAt: null },
        select: { id: true },
      });
      if (!branch) {
        throw new NotFoundException('Specified branch does not belong to this tenant');
      }
    }

    let user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const rawPassword = dto.password ?? randomBytes(16).toString('hex');
      const passwordHash = await this.tokenService.hashPassword(rawPassword);
      user = await this.prisma.user.create({
        data: {
          email,
          phone: dto.phone?.trim() ?? null,
          fullName: dto.fullName.trim(),
          passwordHash,
          status: UserStatus.ACTIVE,
          emailVerified: true,
        },
      });
    }

    const existing = await this.prisma.userRoleAssignment.findFirst({
      where: {
        userId: user.id,
        roleId: role.id,
        tenantId,
        branchId: dto.branchId ?? null,
        isActive: true,
      },
    });
    if (existing) {
      throw new ConflictException('Staff member already holds this role assignment');
    }

    const assignment = await this.prisma.userRoleAssignment.create({
      data: {
        userId: user.id,
        roleId: role.id,
        tenantId,
        branchId: dto.branchId ?? null,
      },
      include: {
        user: { select: { id: true, email: true, fullName: true, status: true } },
        role: { select: { id: true, code: true, name: true } },
        branch: { select: { id: true, code: true, name: true } },
      },
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'staff.assigned',
      entityType: 'UserRoleAssignment',
      entityId: assignment.id,
      metadata: { targetUserId: user.id, roleCode, branchId: dto.branchId ?? null },
    });

    return assignment;
  }

  async updateStaffRole(
    tenantId: string,
    targetUserId: string,
    dto: UpdateStaffRoleDto,
    actorId: string,
  ) {
    const roleCode = dto.roleCode.trim().toUpperCase();
    const role = await this.prisma.role.findFirst({
      where: {
        code: roleCode,
        scope: RoleScope.TENANT,
        OR: [{ tenantId: null }, { tenantId }],
      },
    });
    if (!role) {
      throw new NotFoundException(`Tenant role '${roleCode}' not found`);
    }

    if (dto.branchId) {
      const branch = await this.prisma.branch.findFirst({
        where: { id: dto.branchId, tenantId, deletedAt: null },
      });
      if (!branch) {
        throw new NotFoundException('Specified branch does not belong to this tenant');
      }
    }

    const existing = await this.prisma.userRoleAssignment.findFirst({
      where: { tenantId, userId: targetUserId, isActive: true },
    });
    if (!existing) {
      throw new NotFoundException('Staff member has no active role in this tenant');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.userRoleAssignment.updateMany({
        where: { tenantId, userId: targetUserId, isActive: true },
        data: { isActive: false },
      });

      return tx.userRoleAssignment.create({
        data: {
          userId: targetUserId,
          roleId: role.id,
          tenantId,
          branchId: dto.branchId ?? null,
          isActive: true,
        },
        include: {
          user: { select: { id: true, email: true, fullName: true } },
          role: { select: { id: true, code: true, name: true } },
          branch: { select: { id: true, code: true, name: true } },
        },
      });
    });

    await this.audit.log({
      tenantId,
      actorId,
      action: 'staff.role_updated',
      entityType: 'User',
      entityId: targetUserId,
      metadata: { roleCode, branchId: dto.branchId ?? null },
    });

    return updated;
  }

  async deactivateStaff(tenantId: string, targetUserId: string, actorId: string) {
    if (targetUserId === actorId) {
      throw new BadRequestException('You cannot revoke your own tenant access');
    }

    const result = await this.prisma.userRoleAssignment.updateMany({
      where: { tenantId, userId: targetUserId, isActive: true },
      data: { isActive: false },
    });

    if (result.count === 0) {
      throw new NotFoundException('Active staff assignment not found');
    }

    await this.audit.log({
      tenantId,
      actorId,
      action: 'staff.deactivated',
      entityType: 'User',
      entityId: targetUserId,
    });

    return { deactivated: true, userId: targetUserId };
  }
}
