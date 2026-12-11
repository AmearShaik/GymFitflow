"use client";

import {
  AttendanceRecord,
  AuditLogItem,
  Branch,
  GymTenant,
  Member,
  MembershipPlan,
  PaymentTransaction,
  SaasPlan,
} from "@/types/fitflow";
import {
  apiRequest,
  getAuthSession,
  setAuthSession,
  StoredAuthUser,
} from "./api-client";

interface BackendAuthResponse {
  accessToken: string;
  refreshToken: string;
  user: StoredAuthUser;
  tenant?: { id: string; name: string; slug: string; status: string };
  branch?: { id: string; code: string; name: string };
}

interface BackendBranch {
  id: string;
  code: string;
  name: string;
  city: string;
  address: string | null;
  maxCapacity: number;
  status: string;
  currentOccupancy?: number;
  activeMembersCount?: number;
  settings?: { gateIntegration?: boolean } | null;
}

interface BackendMembershipPlan {
  id: string;
  name: string;
  category: string;
  durationDays: number;
  price: string | number;
  benefits: string[];
  isPopular: boolean;
  activeSubscribers?: number;
}

interface BackendMember {
  id: string;
  memberCode: string;
  fullName: string;
  email: string;
  phone: string;
  homeBranchId: string;
  homeBranch?: { id: string; code: string; name: string };
  status: "ACTIVE" | "EXPIRING" | "EXPIRED" | "FROZEN" | "SUSPENDED";
  createdAt: string;
  lastCheckInAt: string | null;
  attendanceStreak: number;
  totalVisits: number;
  goal: string | null;
  weightKg: string | number | null;
  bodyFatPct: string | number | null;
  avatarColor: string | null;
  pendingBalance?: number;
  subscriptions?: Array<{
    endDate: string;
    plan?: { id: string; name: string };
  }>;
}

interface BackendAttendance {
  id: string;
  memberId: string;
  checkInAt: string;
  checkOutAt: string | null;
  entryMethod: "QR_SCAN" | "RECEPTION_DESK" | "GATE_PASS";
  status: "CHECKED_IN" | "CHECKED_OUT";
  member: { id: string; memberCode: string; fullName: string };
  branch: { id: string; name: string };
}

interface BackendInvoice {
  id: string;
  invoiceNumber: string;
  memberId: string;
  description: string;
  totalAmount: string | number;
  paidAmount: string | number;
  status: "PENDING" | "PAID" | "PARTIALLY_PAID" | "REFUNDED" | "VOID";
  createdAt: string;
  member?: { id: string; fullName: string; memberCode: string };
  branch?: { id: string; name: string };
}

interface BackendTenant {
  id: string;
  name: string;
  ownerEmail: string;
  status: "TRIAL" | "ACTIVE" | "SUSPENDED" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
  subscriptions?: Array<{
    saasPlan?: { name: string; monthlyPrice: string | number };
  }>;
  _count?: { branches: number; members: number };
}

interface BackendSaasPlan {
  id: string;
  code: string;
  name: string;
  tagline: string | null;
  monthlyPrice: string | number;
  yearlyPrice: string | number;
  maxBranches: number;
  maxMembers: number;
  features: string[];
}

interface BackendAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  createdAt: string;
  actor?: { fullName: string; email: string } | null;
  tenant?: { name: string } | null;
}

function mapMemberStatus(
  status: BackendMember["status"],
): Member["status"] {
  switch (status) {
    case "EXPIRING":
      return "expiring";
    case "EXPIRED":
    case "SUSPENDED":
      return "expired";
    case "FROZEN":
      return "frozen";
    default:
      return "active";
  }
}

function mapPlanCategory(
  raw: string,
): MembershipPlan["category"] {
  if (
    raw === "Strength & Cardio" ||
    raw === "All-Access VIP" ||
    raw === "Personal Training" ||
    raw === "Classes Only"
  ) {
    return raw;
  }
  return "Strength & Cardio";
}

function mapEntryMethod(
  method: BackendAttendance["entryMethod"],
): AttendanceRecord["entryMethod"] {
  switch (method) {
    case "QR_SCAN":
      return "QR Scan (Simulated)";
    case "GATE_PASS":
      return "Gate Pass (Demo)";
    default:
      return "Reception Desk";
  }
}

function mapInvoiceStatus(
  status: BackendInvoice["status"],
): PaymentTransaction["status"] {
  switch (status) {
    case "PAID":
      return "paid";
    case "REFUNDED":
      return "refunded";
    case "VOID":
      return "failed";
    default:
      return "pending";
  }
}

function mapTenantPlanName(raw?: string): GymTenant["planName"] {
  if (
    raw === "Starter" ||
    raw === "Growth" ||
    raw === "Professional" ||
    raw === "Enterprise"
  ) {
    return raw;
  }
  return "Growth";
}

export function mapBackendMember(m: BackendMember): Member {
  const latestSub = m.subscriptions?.[0];
  return {
    id: m.id,
    memberCode: m.memberCode,
    name: m.fullName,
    email: m.email,
    phone: m.phone,
    branchId: m.homeBranchId,
    branchName: m.homeBranch?.name ?? "Main Branch",
    planId: latestSub?.plan?.id ?? "",
    planName: latestSub?.plan?.name ?? "No Active Plan",
    status: mapMemberStatus(m.status),
    joinDate: m.createdAt.slice(0, 10),
    expiryDate: latestSub?.endDate ? latestSub.endDate.slice(0, 10) : "—",
    lastCheckIn: m.lastCheckInAt
      ? new Date(m.lastCheckInAt).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "Never",
    attendanceStreak: m.attendanceStreak,
    totalVisits: m.totalVisits,
    trainerName: "Assigned Coach",
    goal: m.goal ?? "General Fitness",
    weightKg: Number(m.weightKg ?? 75),
    bodyFatPct: Number(m.bodyFatPct ?? 18),
    pendingBalance: Number(m.pendingBalance ?? 0),
    avatarColor: m.avatarColor ?? "#B7F34A",
  };
}

export function mapBackendPlan(p: BackendMembershipPlan): MembershipPlan {
  return {
    id: p.id,
    name: p.name,
    category: mapPlanCategory(p.category),
    durationDays: p.durationDays,
    price: Number(p.price),
    activeSubscribers: p.activeSubscribers ?? 0,
    benefits: Array.isArray(p.benefits) ? p.benefits : [],
    popular: p.isPopular,
  };
}

export function mapBackendAttendance(a: BackendAttendance): AttendanceRecord {
  return {
    id: a.id,
    memberId: a.memberId,
    memberName: a.member.fullName,
    memberCode: a.member.memberCode,
    branchName: a.branch.name,
    planName: "Active Pass",
    checkInTime: new Date(a.checkInAt).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    checkOutTime: a.checkOutAt
      ? new Date(a.checkOutAt).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : null,
    entryMethod: mapEntryMethod(a.entryMethod),
    status: a.status === "CHECKED_IN" ? "checked_in" : "checked_out",
  };
}

export function mapBackendInvoiceToPayment(inv: BackendInvoice): PaymentTransaction {
  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    memberId: inv.memberId,
    memberName: inv.member?.fullName ?? "Member",
    description: inv.description,
    amount: Number(inv.totalAmount),
    method: "card",
    status: mapInvoiceStatus(inv.status),
    date: inv.createdAt.slice(0, 10),
    branchName: inv.branch?.name ?? "Main Branch",
  };
}

export function mapBackendBranch(b: BackendBranch): Branch {
  return {
    id: b.id,
    name: b.name,
    city: b.city,
    address: b.address ?? "",
    capacity: b.maxCapacity,
    currentOccupancy: b.currentOccupancy ?? 0,
    activeMembers: b.activeMembersCount ?? 0,
    monthlyRevenue: 0,
    manager: "Branch Lead",
    gateStatus: b.settings?.gateIntegration ? "online" : "simulated_standby",
  };
}

export const authApi = {
  async login(email: string, password: string) {
    const res = await apiRequest<BackendAuthResponse>("/auth/login", {
      method: "POST",
      skipAuth: true,
      body: { email, password, deviceName: "FitFlow Web Portal" },
    });
    const activeTenantId =
      res.data.user.activeTenantId ??
      res.data.user.tenants?.[0]?.tenantId ??
      null;
    const activeBranchId = res.data.user.tenants?.[0]?.branchId ?? null;
    setAuthSession({
      accessToken: res.data.accessToken,
      refreshToken: res.data.refreshToken,
      activeTenantId,
      activeBranchId,
      user: res.data.user,
    });
    return res.data;
  },

  async registerGym(payload: {
    ownerName: string;
    gymName: string;
    city: string;
    email: string;
    password: string;
    planCode: "STARTER" | "GROWTH" | "PROFESSIONAL" | "ENTERPRISE";
  }) {
    const res = await apiRequest<BackendAuthResponse>("/auth/register-gym", {
      method: "POST",
      skipAuth: true,
      body: payload,
    });
    setAuthSession({
      accessToken: res.data.accessToken,
      refreshToken: res.data.refreshToken,
      activeTenantId: res.data.tenant?.id ?? res.data.user.activeTenantId,
      activeBranchId: res.data.branch?.id ?? null,
      user: res.data.user,
    });
    return res.data;
  },

  async logout() {
    const session = getAuthSession();
    try {
      if (session?.accessToken && !session.accessToken.startsWith("demo-")) {
        await apiRequest("/auth/logout", {
          method: "POST",
          body: { refreshToken: session.refreshToken },
        });
      }
    } finally {
      setAuthSession(null);
    }
  },

  async logoutAll() {
    const session = getAuthSession();
    try {
      if (session?.accessToken && !session.accessToken.startsWith("demo-")) {
        await apiRequest("/auth/logout-all", {
          method: "POST",
          body: {},
        });
      }
    } finally {
      setAuthSession(null);
    }
  },
};

export const gymApi = {
  async listBranches(): Promise<Branch[]> {
    const res = await apiRequest<BackendBranch[]>("/branches");
    return res.data.map(mapBackendBranch);
  },

  async listPlans(): Promise<MembershipPlan[]> {
    const res = await apiRequest<BackendMembershipPlan[]>("/membership-plans");
    return res.data.map(mapBackendPlan);
  },

  async createPlan(payload: {
    name: string;
    category: string;
    durationDays: number;
    price: number;
    benefits?: string[];
  }): Promise<MembershipPlan> {
    const res = await apiRequest<BackendMembershipPlan>("/membership-plans", {
      method: "POST",
      body: payload,
    });
    return mapBackendPlan(res.data);
  },

  async listMembers(): Promise<Member[]> {
    const res = await apiRequest<BackendMember[]>("/members?limit=50");
    return res.data.map(mapBackendMember);
  },

  async createMember(payload: {
    fullName: string;
    email: string;
    phone: string;
    homeBranchId: string;
    planId?: string;
    goal?: string;
  }): Promise<Member> {
    const res = await apiRequest<BackendMember>("/members", {
      method: "POST",
      body: payload,
    });
    return mapBackendMember(res.data);
  },

  async freezeMember(memberId: string) {
    return apiRequest(`/members/${memberId}/freeze`, { method: "POST" });
  },

  async unfreezeMember(memberId: string) {
    return apiRequest(`/members/${memberId}/unfreeze`, { method: "POST" });
  },

  async listAttendance(): Promise<AttendanceRecord[]> {
    const res = await apiRequest<BackendAttendance[]>("/attendance?limit=50");
    return res.data.map(mapBackendAttendance);
  },

  async checkIn(payload: {
    memberId?: string;
    memberCode?: string;
    branchId?: string;
    entryMethod?: "QR_SCAN" | "RECEPTION_DESK" | "GATE_PASS";
  }): Promise<AttendanceRecord> {
    const res = await apiRequest<BackendAttendance>("/attendance/check-in", {
      method: "POST",
      body: payload,
    });
    return mapBackendAttendance(res.data);
  },

  async checkOut(attendanceId: string): Promise<AttendanceRecord> {
    const res = await apiRequest<BackendAttendance>("/attendance/check-out", {
      method: "POST",
      body: { attendanceId },
    });
    return mapBackendAttendance(res.data);
  },

  async listInvoices(): Promise<PaymentTransaction[]> {
    const res = await apiRequest<BackendInvoice[]>("/billing/invoices?limit=50");
    return res.data.map(mapBackendInvoiceToPayment);
  },

  async recordInvoicePayment(invoiceId: string, amount: number) {
    return apiRequest("/billing/payments", {
      method: "POST",
      idempotencyKey: `web-pay-${invoiceId}-${amount}-${Date.now()}`,
      body: {
        invoiceId,
        amount,
        method: "CARD",
        referenceNumber: `WEB-${Date.now()}`,
      },
    });
  },
};

export const platformApi = {
  async listPublicPlans(): Promise<SaasPlan[]> {
    const res = await apiRequest<BackendSaasPlan[]>("/platform/plans", {
      skipAuth: true,
    });
    return res.data.map((p) => ({
      id: p.id,
      name: mapTenantPlanName(p.name),
      tagline: p.tagline ?? "",
      monthlyPrice: Number(p.monthlyPrice),
      yearlyPrice: Number(p.yearlyPrice),
      maxBranches: `${p.maxBranches} Branches`,
      maxMembers: `Up to ${p.maxMembers} Members`,
      recommended: p.code === "GROWTH",
      features: Array.isArray(p.features) ? p.features : [],
      activeGyms: 0,
    }));
  },

  async listTenants(): Promise<GymTenant[]> {
    const res = await apiRequest<BackendTenant[]>("/platform/tenants?limit=50", {
      tenantId: null,
      branchId: null,
    });
    return res.data.map((t) => {
      const sub = t.subscriptions?.[0];
      return {
        id: t.id,
        name: t.name,
        ownerName: t.ownerEmail.split("@")[0],
        ownerEmail: t.ownerEmail,
        city: "Cloud Tenant",
        branchesCount: t._count?.branches ?? 0,
        membersCount: t._count?.members ?? 0,
        planName: mapTenantPlanName(sub?.saasPlan?.name),
        status:
          t.status === "ACTIVE"
            ? "active"
            : t.status === "TRIAL"
              ? "trial"
              : "inactive",
        mrr: Number(sub?.saasPlan?.monthlyPrice ?? 0),
        joinedAt: t.createdAt.slice(0, 10),
        lastActive: new Date(t.updatedAt).toLocaleDateString(),
      };
    });
  },

  async updateTenantStatus(
    tenantId: string,
    status: "ACTIVE" | "INACTIVE" | "SUSPENDED" | "TRIAL",
  ) {
    return apiRequest(`/platform/tenants/${tenantId}/status`, {
      method: "PATCH",
      tenantId: null,
      branchId: null,
      body: { status },
    });
  },

  async listAuditLogs(): Promise<AuditLogItem[]> {
    const res = await apiRequest<BackendAuditLog[]>("/platform/audit-logs?limit=25", {
      tenantId: null,
      branchId: null,
    });
    return res.data.map((log) => ({
      id: log.id,
      actor: log.actor?.fullName ?? "System",
      role: log.actor?.email ?? "Platform",
      action: log.action,
      target: log.tenant?.name ?? log.entityType,
      timestamp: new Date(log.createdAt).toLocaleString(),
      ip: log.ipAddress ?? "—",
    }));
  },
};
