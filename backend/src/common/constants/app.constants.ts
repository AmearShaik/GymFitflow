export const SYSTEM_PERMISSIONS = [
  { code: 'platform.tenants.read', module: 'platform', description: 'View all gym tenants' },
  { code: 'platform.tenants.manage', module: 'platform', description: 'Create and manage tenants' },
  { code: 'platform.plans.manage', module: 'platform', description: 'Manage SaaS subscription plans' },
  { code: 'branches.read', module: 'branches', description: 'View authorized branches' },
  { code: 'branches.manage', module: 'branches', description: 'Create and update branches' },
  { code: 'members.read', module: 'members', description: 'View gym members' },
  { code: 'members.create', module: 'members', description: 'Register new gym members' },
  { code: 'members.update', module: 'members', description: 'Update member profiles' },
  { code: 'members.delete', module: 'members', description: 'Suspend or deactivate members' },
  { code: 'memberships.manage', module: 'memberships', description: 'Manage plans and subscriptions' },
  { code: 'payments.read', module: 'payments', description: 'View payments and invoices' },
  { code: 'payments.create', module: 'payments', description: 'Create payment orders and receipts' },
  { code: 'payments.refund', module: 'payments', description: 'Process payment refunds' },
  { code: 'attendance.read', module: 'attendance', description: 'View attendance logs and occupancy' },
  { code: 'attendance.checkin', module: 'attendance', description: 'Perform member check-in/check-out' },
  { code: 'staff.manage', module: 'staff', description: 'Manage gym staff and roles' },
  { code: 'reports.view', module: 'reports', description: 'View business and financial reports' },
  { code: 'settings.manage', module: 'settings', description: 'Update tenant and branch settings' },
] as const;

export const SYSTEM_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  PLATFORM_SUPPORT: 'PLATFORM_SUPPORT',
  GYM_OWNER: 'GYM_OWNER',
  BRANCH_MANAGER: 'BRANCH_MANAGER',
  RECEPTIONIST: 'RECEPTIONIST',
  TRAINER: 'TRAINER',
  ACCOUNTANT: 'ACCOUNTANT',
  MEMBER: 'MEMBER',
} as const;

export const SKIP_TRANSFORM_KEY = 'fitflow:skip_transform';
export const IS_PUBLIC_KEY = 'fitflow:is_public';
export const REQUIRE_PERMISSIONS_KEY = 'fitflow:require_permissions';
export const PLATFORM_ONLY_KEY = 'fitflow:platform_only';
export const SKIP_TENANT_CHECK_KEY = 'fitflow:skip_tenant_check';
export const TENANT_HEADER = 'x-tenant-id';
export const BRANCH_HEADER = 'x-branch-id';
export const IDEMPOTENCY_HEADER = 'idempotency-key';

