import { RoleScope, UserStatus } from '@prisma/client';

export interface JwtAccessPayload {
  sub: string;
  email: string;
  fullName: string;
  isPlatformUser: boolean;
  activeTenantId: string | null;
  jti: string;
  type: 'access';
  iat: number;
  exp: number;
}

export interface JwtRefreshPayload {
  sub: string;
  sessionId: string;
  jti: string;
  type: 'refresh';
  iat: number;
  exp: number;
}

export interface QrCheckInPayload {
  sub: string; // memberId
  tenantId: string;
  nonce: string;
  type: 'qr_checkin';
  iat: number;
  exp: number;
}

export interface UserRoleContext {
  assignmentId: string;
  roleId: string;
  roleCode: string;
  roleName: string;
  scope: RoleScope;
  tenantId: string | null;
  branchId: string | null;
  permissions: string[];
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  isPlatformUser: boolean;
  status: UserStatus;
  activeTenantId: string | null;
  jti: string;
  tokenExp: number;
  assignments: UserRoleContext[];
}

export interface TenantRequestContext {
  tenantId: string | null;
  branchId: string | null;
  isPlatformContext: boolean;
  roles: string[];
  permissions: string[];
  /** Null means unrestricted across all branches in the tenant; array limits access to specific branch IDs */
  scopedBranchIds: string[] | null;
}
