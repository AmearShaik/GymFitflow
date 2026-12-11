"use client";

import React, { useEffect, useState } from "react";
import {
  Activity,
  Apple,
  Bell,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  Dumbbell,
  FileText,
  Layers,
  QrCode,
  Settings,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
  Wallet,
  Wrench,
  Repeat,
} from "lucide-react";
import { DashboardNavItem, DashboardShell } from "@/components/layout/dashboard-shell";
import { Badge, Select } from "@/components/ui/primitives";
import { OwnerOverview } from "@/components/dashboard/gym-owner/owner-overview";
import { OwnerMembers } from "@/components/dashboard/gym-owner/owner-members";
import { OwnerPlansPayments } from "@/components/dashboard/gym-owner/owner-plans-payments";
import { OwnerFitnessTeam } from "@/components/dashboard/gym-owner/owner-fitness-team";
import { OwnerFinanceOps } from "@/components/dashboard/gym-owner/owner-finance-ops";
import {
  MOCK_ATTENDANCE,
  MOCK_BRANCHES,
  MOCK_MEMBERS,
  MOCK_MEMBERSHIP_PLANS,
  MOCK_PAYMENTS,
} from "@/mock-data/gym-data";
import {
  AttendanceRecord,
  Branch,
  Member,
  MembershipPlan,
  PaymentTransaction,
} from "@/types/fitflow";
import { useApp } from "@/components/providers/theme-provider";
import { ApiError, getAuthSession } from "@/lib/api-client";
import { gymApi } from "@/lib/fitflow-api";

const OWNER_NAV: DashboardNavItem[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "members", label: "Members", icon: Users },
  { id: "memberships", label: "Memberships", icon: Repeat },
  { id: "plans", label: "Plans & Categories", icon: Layers },
  { id: "attendance", label: "Attendance", icon: QrCode },
  { id: "trainers", label: "Trainers", icon: UserRound },
  { id: "staff", label: "Staff", icon: ShieldCheck },
  { id: "pt", label: "Personal Training", icon: UserCheck },
  { id: "classes", label: "Classes", icon: CalendarDays },
  { id: "workouts", label: "Workouts", icon: Dumbbell },
  { id: "diets", label: "Diet Plans", icon: Apple },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "finance", label: "Finance", icon: Wallet },
  { id: "reports", label: "Reports", icon: ChartNoAxesCombined },
  { id: "equipment", label: "Equipment", icon: Wrench },
  { id: "automation", label: "Automation", icon: Bell },
  { id: "branches", label: "Branches", icon: Building2 },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function GymOwnerDashboardPage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [userName, setUserName] = useState("Rohan Deshmukh");
  const [tenantName, setTenantName] = useState("Vajra Fitness Club");

  const [branches, setBranches] = useState<Branch[]>(MOCK_BRANCHES);
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [plans, setPlans] = useState<MembershipPlan[]>(MOCK_MEMBERSHIP_PLANS);
  const [payments, setPayments] = useState<PaymentTransaction[]>(MOCK_PAYMENTS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  useEffect(() => {
    const session = getAuthSession();
    if (!session?.accessToken || session.accessToken.startsWith("demo-") || !session.activeTenantId) return;

    const activeTenant = session.user.tenants?.find(
      (t) => t.tenantId === session.activeTenantId,
    );

    let cancelled = false;
    (async () => {
      try {
        const [liveBranches, livePlans, liveMembers, liveAttendance, liveInvoices] =
          await Promise.all([
            gymApi.listBranches(),
            gymApi.listPlans(),
            gymApi.listMembers(),
            gymApi.listAttendance(),
            gymApi.listInvoices(),
          ]);
        if (cancelled) return;
        setUserName(session.user.fullName);
        if (activeTenant?.name) setTenantName(activeTenant.name);
        setBranches(liveBranches);
        setPlans(livePlans);
        setMembers(liveMembers);
        setAttendance(liveAttendance);
        setPayments(liveInvoices);
        setIsLiveApi(true);
      } catch {
        // Keep demo fallback data if backend is unavailable or user lacks permissions
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const activeBranchObj =
    selectedBranch === "all"
      ? null
      : branches.find((b) => b.name === selectedBranch) ?? null;

  const branchMembers =
    selectedBranch === "all"
      ? members
      : members.filter((m) => m.branchName === selectedBranch);

  const branchPayments =
    selectedBranch === "all"
      ? payments
      : payments.filter((p) => p.branchName === selectedBranch);

  const branchAttendance =
    selectedBranch === "all"
      ? attendance
      : attendance.filter((a) => a.branchName === selectedBranch);

  const occupancyCount = activeBranchObj
    ? activeBranchObj.currentOccupancy
    : isLiveApi
    ? branches.reduce((sum, b) => sum + b.currentOccupancy, 0)
    : branches.reduce((sum, b) => sum + b.currentOccupancy, 0) +
      Math.max(0, attendance.filter((a) => a.status === "checked_in").length - 3);
  const capacityTotal = activeBranchObj
    ? activeBranchObj.capacity
    : branches.reduce((sum, b) => sum + b.capacity, 0) || 180;

  const handleAddMember = async (member: Member) => {
    if (!isLiveApi) {
      setMembers((prev) => [member, ...prev]);
      return;
    }

    const targetBranch =
      branches.find((b) => b.name === member.branchName) ?? branches[0];
    if (!targetBranch) return;

    try {
      const created = await gymApi.createMember({
        fullName: member.name,
        email: member.email,
        phone: member.phone,
        homeBranchId: targetBranch.id,
        planId: member.planId || undefined,
        goal: member.goal,
      });
      setMembers((prev) => [created, ...prev]);
      const refreshedInvoices = await gymApi.listInvoices();
      setPayments(refreshedInvoices);
      showToast({
        title: `Member ${created.name} saved`,
        description: `Code ${created.memberCode} persisted to PostgreSQL.`,
        variant: "success",
      });
    } catch (err) {
      showToast({
        title: "Could not create member",
        description: err instanceof ApiError ? err.message : "Backend request failed",
        variant: "warning",
      });
    }
  };

  const handleUpdateMemberStatus = async (id: string, status: Member["status"]) => {
    if (isLiveApi && (status === "frozen" || status === "active")) {
      try {
        if (status === "frozen") {
          await gymApi.freezeMember(id);
        } else {
          await gymApi.unfreezeMember(id);
        }
      } catch (err) {
        showToast({
          title: "Status update failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
        return;
      }
    }

    setMembers((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              status,
              pendingBalance: status === "active" ? 0 : m.pendingBalance,
            }
          : m,
      ),
    );
  };

  const handleAddPlan = async (plan: MembershipPlan) => {
    if (!isLiveApi) {
      setPlans((prev) => [plan, ...prev]);
      return;
    }

    try {
      const created = await gymApi.createPlan({
        name: plan.name,
        category: plan.category,
        durationDays: plan.durationDays,
        price: plan.price,
        benefits: plan.benefits,
      });
      setPlans((prev) => [created, ...prev]);
    } catch (err) {
      showToast({
        title: "Could not create plan",
        description: err instanceof ApiError ? err.message : "Backend request failed",
        variant: "warning",
      });
    }
  };

  const handleSimulateCheckIn = async (memberCode: string) => {
    if (isLiveApi) {
      try {
        const branchObj =
          selectedBranch !== "all"
            ? branches.find((b) => b.name === selectedBranch)
            : undefined;
        const created = await gymApi.checkIn({
          memberCode: memberCode.trim(),
          branchId: branchObj?.id,
          entryMethod: "QR_SCAN",
        });
        setAttendance((prev) => [created, ...prev]);
        showToast({
          title: `Checked In: ${created.memberName}`,
          description: `${created.branchName} • Recorded via API`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "Check-in rejected",
          description: err instanceof ApiError ? err.message : "Backend check-in failed",
          variant: "warning",
        });
      }
      return;
    }

    const match = members.find(
      (m) => m.memberCode.toLowerCase() === memberCode.trim().toLowerCase(),
    );
    if (!match) {
      showToast({
        title: "Member code not found in demo list",
        description: "Try FF-1042, FF-1048, or FF-1055.",
        variant: "warning",
      });
      return;
    }
    const record: AttendanceRecord = {
      id: `att-${Date.now()}`,
      memberId: match.id,
      memberName: match.name,
      memberCode: match.memberCode,
      branchName: match.branchName,
      planName: match.planName,
      checkInTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      checkOutTime: null,
      entryMethod: "QR Scan (Simulated)",
      status: "checked_in",
    };
    setAttendance((prev) => [record, ...prev]);
    showToast({
      title: `Simulated QR Check-In: ${match.name}`,
      description: `${match.planName} verified in local demo state.`,
      variant: "success",
    });
  };

  const handleCheckOut = async (id: string) => {
    if (isLiveApi) {
      try {
        const updated = await gymApi.checkOut(id);
        setAttendance((prev) => prev.map((a) => (a.id === id ? updated : a)));
        showToast({ title: "Member checked out via API", variant: "info" });
      } catch (err) {
        showToast({
          title: "Check-out failed",
          description: err instanceof ApiError ? err.message : "Backend check-out failed",
          variant: "warning",
        });
      }
      return;
    }

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setAttendance((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, status: "checked_out", checkOutTime: now } : a,
      ),
    );
    showToast({ title: "Member checked out (Demo)", variant: "info" });
  };

  const handleMarkPaid = async (paymentId: string) => {
    const target = payments.find((p) => p.id === paymentId);
    if (isLiveApi && target) {
      try {
        await gymApi.recordInvoicePayment(paymentId, target.amount);
        setPayments((prev) =>
          prev.map((p) => (p.id === paymentId ? { ...p, status: "paid" } : p)),
        );
        showToast({
          title: "Payment recorded via API",
          description: `Invoice ${target.invoiceNumber} marked PAID.`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "Payment recording failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: "paid" } : p)),
    );
    showToast({
      title: "Simulated payment recorded",
      description: "Marked invoice paid in local mock state (no real transaction).",
      variant: "success",
    });
  };

  const handleRefundPayment = (paymentId: string, reason: string) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: "refunded" } : p)),
    );
    showToast({
      title: "Simulated refund recorded",
      description: `Marked refunded in local demo state (${reason}).`,
      variant: "info",
    });
  };

  const handleAddInvoice = (invoice: PaymentTransaction) => {
    setPayments((prev) => [invoice, ...prev]);
    showToast({
      title: `Invoice ${invoice.invoiceNumber} created (Demo)`,
      variant: "success",
    });
  };

  return (
    <DashboardShell
      roleLabel="Gym Owner Portal"
      userName={userName}
      userTitle={tenantName}
      navItems={OWNER_NAV.map((item) =>
        item.id === "members" ? { ...item, badge: String(members.length) } : item,
      )}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      headerRight={
        <div className="flex items-center gap-2">
          <Badge variant={isLiveApi ? "success" : "lime"}>
            {isLiveApi ? "Live API" : "Demo Data"}
          </Badge>
          <Select
            aria-label="Filter by branch"
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="h-9 text-xs max-w-[195px]"
          >
            <option value="all">Overall (All Branches — {branches.length})</option>
            {branches.map((b) => (
              <option key={b.id} value={b.name}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>
      }
    >
      {activeTab === "overview" && (
        <OwnerOverview
          tenantName={tenantName}
          selectedBranch={selectedBranch}
          branches={branches}
          members={branchMembers}
          payments={branchPayments}
          occupancyCount={occupancyCount}
          capacityTotal={capacityTotal}
          onNavigate={setActiveTab}
          onSelectMember={(m) => {
            setSelectedMember(m);
            setActiveTab("members");
          }}
        />
      )}

      {activeTab === "members" && (
        <OwnerMembers
          members={members}
          plans={plans}
          selectedBranch={selectedBranch}
          searchQuery={searchQuery}
          onAddMember={handleAddMember}
          onUpdateMemberStatus={handleUpdateMemberStatus}
          selectedMember={selectedMember}
          onSelectMember={setSelectedMember}
        />
      )}

      {(activeTab === "memberships" ||
        activeTab === "plans" ||
        activeTab === "payments" ||
        activeTab === "invoices") && (
        <OwnerPlansPayments
          mode={activeTab}
          selectedBranch={selectedBranch}
          plans={plans}
          members={branchMembers}
          payments={branchPayments}
          onAddPlan={handleAddPlan}
          onUpdateMemberStatus={handleUpdateMemberStatus}
          onMarkPaid={handleMarkPaid}
          onRefundPayment={handleRefundPayment}
          onAddInvoice={handleAddInvoice}
        />
      )}

      {(activeTab === "attendance" ||
        activeTab === "trainers" ||
        activeTab === "staff" ||
        activeTab === "pt" ||
        activeTab === "classes" ||
        activeTab === "workouts" ||
        activeTab === "diets") && (
        <OwnerFitnessTeam
          mode={activeTab}
          selectedBranch={selectedBranch}
          attendance={branchAttendance}
          onSimulateCheckIn={handleSimulateCheckIn}
          onCheckOut={handleCheckOut}
        />
      )}

      {(activeTab === "finance" ||
        activeTab === "reports" ||
        activeTab === "equipment" ||
        activeTab === "automation" ||
        activeTab === "branches" ||
        activeTab === "settings") && (
        <OwnerFinanceOps
          mode={activeTab}
          selectedBranch={selectedBranch}
          branches={branches}
          onSelectBranch={setSelectedBranch}
        />
      )}
    </DashboardShell>
  );
}

