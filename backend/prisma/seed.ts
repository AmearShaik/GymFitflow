import {
  AttendanceStatus,
  EntryMethod,
  InvoiceStatus,
  MemberSubscriptionStatus,
  MembershipStatus,
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  RoleScope,
  SubscriptionStatus,
  TenantStatus,
  UserStatus,
} from '@prisma/client';
import * as argon2 from 'argon2';
import { SYSTEM_PERMISSIONS, SYSTEM_ROLES } from '../src/common/constants/app.constants';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  console.log('Seeding FitFlow Phase 1 foundation data...');

  // 1. Seed system permissions
  for (const perm of SYSTEM_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { module: perm.module, description: perm.description },
      create: {
        code: perm.code,
        module: perm.module,
        description: perm.description,
      },
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const permByCode = new Map(allPermissions.map((p) => [p.code, p.id]));

  // 2. Seed global/system role templates
  const roleDefinitions: Array<{
    code: string;
    name: string;
    scope: RoleScope;
    perms: string[];
  }> = [
    {
      code: SYSTEM_ROLES.SUPER_ADMIN,
      name: 'Super Admin',
      scope: RoleScope.PLATFORM,
      perms: allPermissions.map((p) => p.code),
    },
    {
      code: SYSTEM_ROLES.PLATFORM_SUPPORT,
      name: 'Platform Support',
      scope: RoleScope.PLATFORM,
      perms: ['platform.tenants.read', 'reports.view'],
    },
    {
      code: SYSTEM_ROLES.GYM_OWNER,
      name: 'Gym Owner',
      scope: RoleScope.TENANT,
      perms: [
        'branches.read',
        'branches.manage',
        'members.read',
        'members.create',
        'members.update',
        'members.delete',
        'memberships.manage',
        'payments.read',
        'payments.create',
        'payments.refund',
        'attendance.read',
        'attendance.checkin',
        'staff.manage',
        'reports.view',
        'settings.manage',
      ],
    },
    {
      code: SYSTEM_ROLES.BRANCH_MANAGER,
      name: 'Branch Manager',
      scope: RoleScope.TENANT,
      perms: [
        'branches.read',
        'members.read',
        'members.create',
        'members.update',
        'memberships.manage',
        'payments.read',
        'payments.create',
        'attendance.read',
        'attendance.checkin',
        'reports.view',
      ],
    },
    {
      code: SYSTEM_ROLES.RECEPTIONIST,
      name: 'Receptionist',
      scope: RoleScope.TENANT,
      perms: [
        'branches.read',
        'members.read',
        'members.create',
        'members.update',
        'payments.read',
        'payments.create',
        'attendance.read',
        'attendance.checkin',
      ],
    },
    {
      code: SYSTEM_ROLES.TRAINER,
      name: 'Trainer',
      scope: RoleScope.TENANT,
      perms: ['branches.read', 'members.read', 'attendance.read'],
    },
    {
      code: SYSTEM_ROLES.ACCOUNTANT,
      name: 'Accountant',
      scope: RoleScope.TENANT,
      perms: ['payments.read', 'reports.view'],
    },
    {
      code: SYSTEM_ROLES.MEMBER,
      name: 'Member',
      scope: RoleScope.TENANT,
      perms: ['attendance.read'],
    },
  ];

  const roleMap = new Map<string, string>();
  for (const def of roleDefinitions) {
    let role = await prisma.role.findFirst({
      where: { tenantId: null, code: def.code },
    });
    if (!role) {
      role = await prisma.role.create({
        data: {
          tenantId: null,
          code: def.code,
          name: def.name,
          scope: def.scope,
          isSystem: true,
        },
      });
    }
    roleMap.set(def.code, role.id);

    for (const permCode of def.perms) {
      const permissionId = permByCode.get(permCode);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId },
        },
        update: {},
        create: { roleId: role.id, permissionId },
      });
    }
  }

  // 3. Seed SaaS plans
  const plans = [
    {
      code: 'STARTER',
      name: 'Starter',
      tagline: 'Single-branch studio plan (Illustrative)',
      monthlyPrice: '1999.00',
      yearlyPrice: '1599.00',
      maxBranches: 1,
      maxMembers: 350,
    },
    {
      code: 'GROWTH',
      name: 'Growth',
      tagline: 'Multi-trainer growing clubs (Illustrative)',
      monthlyPrice: '3999.00',
      yearlyPrice: '3199.00',
      maxBranches: 3,
      maxMembers: 1500,
    },
    {
      code: 'PROFESSIONAL',
      name: 'Professional',
      tagline: 'Multi-branch fitness chains (Illustrative)',
      monthlyPrice: '7999.00',
      yearlyPrice: '6499.00',
      maxBranches: 10,
      maxMembers: 6000,
    },
    {
      code: 'ENTERPRISE',
      name: 'Enterprise',
      tagline: 'Custom white-label enterprise deployments',
      monthlyPrice: '15999.00',
      yearlyPrice: '12999.00',
      maxBranches: 100,
      maxMembers: 50000,
    },
  ];

  for (const p of plans) {
    await prisma.saasPlan.upsert({
      where: { code: p.code },
      update: {
        name: p.name,
        tagline: p.tagline,
        monthlyPrice: p.monthlyPrice,
        yearlyPrice: p.yearlyPrice,
        maxBranches: p.maxBranches,
        maxMembers: p.maxMembers,
      },
      create: p,
    });
  }

  const proPlan = await prisma.saasPlan.findUniqueOrThrow({ where: { code: 'PROFESSIONAL' } });
  const growthPlan = await prisma.saasPlan.findUniqueOrThrow({ where: { code: 'GROWTH' } });

  // 4. Seed two isolated demo gym tenants
  const apexTenant = await prisma.tenant.upsert({
    where: { slug: 'apex-iron-athletics' },
    update: {},
    create: {
      name: 'Apex Iron Athletics',
      slug: 'apex-iron-athletics',
      ownerEmail: 'marcus@apexiron.example',
      phone: '+919845010100',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      status: TenantStatus.ACTIVE,
      settings: { create: { allowMultiBranchAccess: true, qrTokenTtlSeconds: 60 } },
      subscriptions: {
        create: {
          saasPlanId: proPlan.id,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: new Date('2026-12-01T00:00:00Z'),
          currentPeriodEnd: new Date('2027-01-01T00:00:00Z'),
        },
      },
    },
  });

  const powerZoneTenant = await prisma.tenant.upsert({
    where: { slug: 'powerzone-gym' },
    update: {},
    create: {
      name: 'PowerZone Gym',
      slug: 'powerzone-gym',
      ownerEmail: 'owner@powerzone.example',
      phone: '+919820144556',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      status: TenantStatus.ACTIVE,
      settings: { create: { allowMultiBranchAccess: true, qrTokenTtlSeconds: 60 } },
      subscriptions: {
        create: {
          saasPlanId: growthPlan.id,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodStart: new Date('2026-12-01T00:00:00Z'),
          currentPeriodEnd: new Date('2027-01-01T00:00:00Z'),
        },
      },
    },
  });

  // 5. Seed branches
  const apexDowntown = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: apexTenant.id, code: 'DOWNTOWN' } },
    update: {},
    create: {
      tenantId: apexTenant.id,
      code: 'DOWNTOWN',
      name: 'Downtown Flagship',
      city: 'Bengaluru, KA',
      address: '100 Feet Road, Indiranagar',
      maxCapacity: 180,
      settings: { create: { tenantId: apexTenant.id, gateIntegration: false } },
    },
  });

  const apexNorth = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: apexTenant.id, code: 'NORTH' } },
    update: {},
    create: {
      tenantId: apexTenant.id,
      code: 'NORTH',
      name: 'North Domain Club',
      city: 'Bengaluru, KA',
      address: '80 Feet Road, Koramangala',
      maxCapacity: 140,
      settings: { create: { tenantId: apexTenant.id, gateIntegration: false } },
    },
  });

  const apexSouth = await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: apexTenant.id, code: 'SOUTH' } },
    update: {},
    create: {
      tenantId: apexTenant.id,
      code: 'SOUTH',
      name: 'HSR Layout Studio',
      city: 'Bengaluru, KA',
      address: '27th Main Road, HSR Sector 1',
      maxCapacity: 95,
      settings: { create: { tenantId: apexTenant.id, gateIntegration: false } },
    },
  });

  await prisma.branch.upsert({
    where: { tenantId_code: { tenantId: powerZoneTenant.id, code: 'MAIN' } },
    update: {},
    create: {
      tenantId: powerZoneTenant.id,
      code: 'MAIN',
      name: 'PowerZone Mumbai Central',
      city: 'Mumbai, MH',
      address: 'Linking Road, Bandra West',
      maxCapacity: 140,
      settings: { create: { tenantId: powerZoneTenant.id, gateIntegration: false } },
    },
  });

  // 6. Seed users with Argon2id password hashes
  const devPasswordHash = await argon2.hash('FitFlow@Dev2026!', { type: argon2.argon2id });

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@fitflow.platform' },
    update: {},
    create: {
      email: 'admin@fitflow.platform',
      fullName: 'FitFlow Platform Admin',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      isPlatformUser: true,
      emailVerified: true,
    },
  });

  const apexOwner = await prisma.user.upsert({
    where: { email: 'marcus@apexiron.example' },
    update: {},
    create: {
      email: 'marcus@apexiron.example',
      fullName: 'Marcus Vance',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  const apexReception = await prisma.user.upsert({
    where: { email: 'taylor@apexiron.example' },
    update: {},
    create: {
      email: 'taylor@apexiron.example',
      fullName: 'Taylor Brooks',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  const apexManager = await prisma.user.upsert({
    where: { email: 'jordan.r@fitflow.example' },
    update: {},
    create: {
      email: 'jordan.r@fitflow.example',
      fullName: 'Jordan Reyes',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  const alexUser = await prisma.user.upsert({
    where: { email: 'alex.rivera@example.com' },
    update: {},
    create: {
      email: 'alex.rivera@example.com',
      fullName: 'Alex Rivera',
      passwordHash: devPasswordHash,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    },
  });

  // 7. Assign roles
  const superAdminRoleId = roleMap.get(SYSTEM_ROLES.SUPER_ADMIN)!;
  const ownerRoleId = roleMap.get(SYSTEM_ROLES.GYM_OWNER)!;
  const managerRoleId = roleMap.get(SYSTEM_ROLES.BRANCH_MANAGER)!;
  const receptionRoleId = roleMap.get(SYSTEM_ROLES.RECEPTIONIST)!;
  const memberRoleId = roleMap.get(SYSTEM_ROLES.MEMBER)!;

  const ensureAssignment = async (
    userId: string,
    roleId: string,
    tenantId: string | null,
    branchId: string | null,
  ) => {
    const existing = await prisma.userRoleAssignment.findFirst({
      where: { userId, roleId, tenantId, branchId },
    });
    if (!existing) {
      await prisma.userRoleAssignment.create({
        data: { userId, roleId, tenantId, branchId },
      });
    }
  };

  await ensureAssignment(superAdmin.id, superAdminRoleId, null, null);
  await ensureAssignment(apexOwner.id, ownerRoleId, apexTenant.id, null);
  await ensureAssignment(apexManager.id, managerRoleId, apexTenant.id, apexDowntown.id);
  await ensureAssignment(apexReception.id, receptionRoleId, apexTenant.id, apexDowntown.id);
  await ensureAssignment(alexUser.id, memberRoleId, apexTenant.id, apexDowntown.id);

  // 8. Seed Membership Plans for Apex Iron Athletics
  const planSpecs = [
    {
      name: 'Core Strength',
      category: 'Strength & Cardio',
      durationDays: 30,
      price: '1999.00',
      allowMultiBranch: false,
      isPopular: false,
      benefits: [
        'Full floor & cardio access',
        'Dynamic mobile QR entry',
        'Progress & attendance tracking',
      ],
    },
    {
      name: 'All-Access Elite',
      category: 'All-Access VIP',
      durationDays: 30,
      price: '3499.00',
      allowMultiBranch: true,
      isPopular: true,
      benefits: [
        'Multi-branch access',
        'Unlimited group classes',
        'Monthly body composition check',
        'Priority locker & recovery zone',
      ],
    },
    {
      name: 'Hybrid Coaching + PT',
      category: 'Personal Training',
      durationDays: 90,
      price: '14999.00',
      allowMultiBranch: true,
      isPopular: false,
      benefits: [
        '12 guided PT sessions',
        'Custom workout & nutrition plan',
        'Bi-weekly progress assessments',
      ],
    },
    {
      name: 'Studio Classes Pass',
      category: 'Classes Only',
      durationDays: 30,
      price: '2499.00',
      allowMultiBranch: false,
      isPopular: false,
      benefits: [
        'HIIT, Spin, Mobility & Yoga',
        'Mobile class booking',
        'Waitlist priority notifications',
      ],
    },
  ];

  const membershipPlansByName = new Map<string, string>();
  for (const spec of planSpecs) {
    let plan = await prisma.membershipPlan.findFirst({
      where: { tenantId: apexTenant.id, name: spec.name, deletedAt: null },
    });
    if (!plan) {
      plan = await prisma.membershipPlan.create({
        data: { tenantId: apexTenant.id, ...spec },
      });
    }
    membershipPlansByName.set(spec.name, plan.id);
  }

  // 9. Seed demo members, subscriptions, attendance & invoices for Apex Iron
  const elitePlanId = membershipPlansByName.get('All-Access Elite')!;
  const strengthPlanId = membershipPlansByName.get('Core Strength')!;
  const ptPlanId = membershipPlansByName.get('Hybrid Coaching + PT')!;
  const classesPlanId = membershipPlansByName.get('Studio Classes Pass')!;

  const demoMembers = [
    {
      memberCode: 'FF-1042',
      userId: alexUser.id,
      homeBranchId: apexDowntown.id,
      fullName: 'Alex Rivera',
      email: 'alex.rivera@example.com',
      phone: '+919845010142',
      goal: 'Lean Muscle & Conditioning',
      weightKg: '78.4',
      bodyFatPct: '14.2',
      avatarColor: '#B7F34A',
      status: MembershipStatus.ACTIVE,
      attendanceStreak: 14,
      totalVisits: 128,
      planId: elitePlanId,
      subStatus: MemberSubscriptionStatus.ACTIVE,
      endDate: new Date('2027-01-14T23:59:59Z'),
    },
    {
      memberCode: 'FF-1048',
      userId: null,
      homeBranchId: apexDowntown.id,
      fullName: 'Sofia Chen',
      email: 'sofia.chen@example.com',
      phone: '+919845010198',
      goal: 'Strength & Mobility',
      weightKg: '61.5',
      bodyFatPct: '19.8',
      avatarColor: '#65A8FF',
      status: MembershipStatus.ACTIVE,
      attendanceStreak: 9,
      totalVisits: 86,
      planId: ptPlanId,
      subStatus: MemberSubscriptionStatus.ACTIVE,
      endDate: new Date('2027-02-02T23:59:59Z'),
    },
    {
      memberCode: 'FF-1055',
      userId: null,
      homeBranchId: apexNorth.id,
      fullName: 'Daniel Okafor',
      email: 'daniel.okafor@example.com',
      phone: '+919845010164',
      goal: 'Fat Loss',
      weightKg: '91.0',
      bodyFatPct: '22.5',
      avatarColor: '#F5B942',
      status: MembershipStatus.EXPIRING,
      attendanceStreak: 5,
      totalVisits: 64,
      planId: strengthPlanId,
      subStatus: MemberSubscriptionStatus.ACTIVE,
      endDate: new Date('2026-12-16T23:59:59Z'),
    },
    {
      memberCode: 'FF-1061',
      userId: null,
      homeBranchId: apexSouth.id,
      fullName: 'Hannah Abbott',
      email: 'hannah.abbott@example.com',
      phone: '+919845010123',
      goal: 'Endurance & Yoga',
      weightKg: '58.2',
      bodyFatPct: '18.4',
      avatarColor: '#39C977',
      status: MembershipStatus.ACTIVE,
      attendanceStreak: 21,
      totalVisits: 112,
      planId: classesPlanId,
      subStatus: MemberSubscriptionStatus.ACTIVE,
      endDate: new Date('2027-01-05T23:59:59Z'),
    },
  ];

  for (const dm of demoMembers) {
    const existingMember = await prisma.member.findUnique({
      where: { tenantId_memberCode: { tenantId: apexTenant.id, memberCode: dm.memberCode } },
    });
    if (!existingMember) {
      const createdMember = await prisma.member.create({
        data: {
          tenantId: apexTenant.id,
          userId: dm.userId,
          homeBranchId: dm.homeBranchId,
          memberCode: dm.memberCode,
          fullName: dm.fullName,
          email: dm.email,
          phone: dm.phone,
          goal: dm.goal,
          weightKg: dm.weightKg,
          bodyFatPct: dm.bodyFatPct,
          avatarColor: dm.avatarColor,
          status: dm.status,
          attendanceStreak: dm.attendanceStreak,
          totalVisits: dm.totalVisits,
          lastCheckInAt: new Date(),
        },
      });

      const sub = await prisma.memberSubscription.create({
        data: {
          tenantId: apexTenant.id,
          memberId: createdMember.id,
          planId: dm.planId,
          branchId: dm.homeBranchId,
          status: dm.subStatus,
          startDate: new Date('2026-12-01T00:00:00Z'),
          endDate: dm.endDate,
        },
      });

      if (dm.memberCode === 'FF-1042') {
        await prisma.attendanceLog.create({
          data: {
            tenantId: apexTenant.id,
            branchId: apexDowntown.id,
            memberId: createdMember.id,
            checkedInByUserId: apexReception.id,
            entryMethod: EntryMethod.QR_SCAN,
            status: AttendanceStatus.CHECKED_IN,
          },
        });

        const inv = await prisma.invoice.create({
          data: {
            tenantId: apexTenant.id,
            branchId: apexDowntown.id,
            memberId: createdMember.id,
            subscriptionId: sub.id,
            invoiceNumber: 'INV-2026-8841',
            description: 'All-Access Elite — Monthly Renewal',
            subtotal: '3499.00',
            taxAmount: '0.00',
            totalAmount: '3499.00',
            paidAmount: '3499.00',
            status: InvoiceStatus.PAID,
            dueDate: new Date('2026-12-11T00:00:00Z'),
            paidAt: new Date('2026-12-11T08:00:00Z'),
          },
        });

        await prisma.payment.create({
          data: {
            tenantId: apexTenant.id,
            branchId: apexDowntown.id,
            invoiceId: inv.id,
            memberId: createdMember.id,
            recordedByUserId: apexReception.id,
            amount: '3499.00',
            method: PaymentMethod.UPI,
            status: PaymentStatus.PAID,
            referenceNumber: 'CARD-TXN-8841',
            idempotencyKey: 'seed-pay-8841',
          },
        });
      }
    }
  }

  console.log('FitFlow Phase 1-4 seed completed successfully.');
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

