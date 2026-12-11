"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Building2,
  ChartNoAxesCombined,
  CheckCircle2,
  CreditCard,
  FileText,
  IndianRupee,
  Layers,
  LifeBuoy,
  Plug,
  Plus,
  RefreshCw,
  Repeat,
  Settings,
  ShieldAlert,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { DashboardShell, DashboardNavItem } from "@/components/layout/dashboard-shell";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  StatCard,
} from "@/components/ui/primitives";
import {
  GYM_PLAN_DISTRIBUTION,
  MOCK_AUDIT_LOGS,
  MOCK_GYM_TENANTS,
  MOCK_SUPPORT_TICKETS,
  PLATFORM_REVENUE_SERIES,
  SAAS_PLANS,
} from "@/mock-data/platform-data";
import { AuditLogItem, GymTenant, SaasPlan, SupportTicket } from "@/types/fitflow";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";
import { ApiError, getAuthSession } from "@/lib/api-client";
import { platformApi } from "@/lib/fitflow-api";

interface PlatformPaymentItem {
  id: string;
  invoiceNo: string;
  gymName: string;
  city: string;
  planName: string;
  period: string;
  mode: "UPI AutoPay" | "NEFT" | "Corporate Card" | "Razorpay NetBanking";
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  paidAt: string;
  status: "settled" | "pending" | "failed";
}

const INITIAL_PLATFORM_PAYMENTS: PlatformPaymentItem[] = [
  {
    id: "FF-TXN-9108",
    invoiceNo: "FF-GST-2026-418",
    gymName: "Shakti Strength Collective",
    city: "Gurugram, HR",
    planName: "Enterprise",
    period: "Dec 2026",
    mode: "NEFT",
    baseAmount: 15999,
    gstAmount: 2880,
    totalAmount: 18879,
    paidAt: "11 Dec 2026",
    status: "settled",
  },
  {
    id: "FF-TXN-9107",
    invoiceNo: "FF-GST-2026-417",
    gymName: "Vajra Fitness Club",
    city: "Bengaluru, KA",
    planName: "Professional",
    period: "Dec 2026",
    mode: "UPI AutoPay",
    baseAmount: 7999,
    gstAmount: 1440,
    totalAmount: 9439,
    paidAt: "11 Dec 2026",
    status: "settled",
  },
  {
    id: "FF-TXN-9106",
    invoiceNo: "FF-GST-2026-416",
    gymName: "Prana Wellness Studio",
    city: "Mumbai, MH",
    planName: "Growth",
    period: "Dec 2026",
    mode: "Corporate Card",
    baseAmount: 3999,
    gstAmount: 720,
    totalAmount: 4719,
    paidAt: "10 Dec 2026",
    status: "settled",
  },
  {
    id: "FF-TXN-9105",
    invoiceNo: "FF-GST-2026-415",
    gymName: "Arogya24 Training",
    city: "Hyderabad, TS",
    planName: "Growth",
    period: "Dec 2026",
    mode: "Razorpay NetBanking",
    baseAmount: 3999,
    gstAmount: 720,
    totalAmount: 4719,
    paidAt: "10 Dec 2026",
    status: "pending",
  },
  {
    id: "FF-TXN-9104",
    invoiceNo: "FF-GST-2026-414",
    gymName: "Agni Performance Gym",
    city: "Pune, MH",
    planName: "Starter",
    period: "Dec 2026",
    mode: "UPI AutoPay",
    baseAmount: 1999,
    gstAmount: 360,
    totalAmount: 2359,
    paidAt: "09 Dec 2026",
    status: "settled",
  },
  {
    id: "FF-TXN-9103",
    invoiceNo: "FF-GST-2026-413",
    gymName: "Dhyana Movement Lab",
    city: "Chennai, TN",
    planName: "Growth",
    period: "Dec 2026",
    mode: "Corporate Card",
    baseAmount: 3999,
    gstAmount: 720,
    totalAmount: 4719,
    paidAt: "07 Dec 2026",
    status: "failed",
  },
];

const PLAN_REVENUE_CONTRIBUTION = [
  { tier: "Starter", revenue: 95952, clubs: 48, fill: "#65A8FF" },
  { tier: "Growth", revenue: 375906, clubs: 94, fill: "#B7F34A" },
  { tier: "Professional", revenue: 415948, clubs: 52, fill: "#8DDC43" },
  { tier: "Enterprise", revenue: 357194, clubs: 18, fill: "#39C977" },
];

const CITY_PLATFORM_REVENUE = [
  { city: "Bengaluru, KA", clubs: 54, members: 4820, mrr: 342000, sharePct: 27.5 },
  { city: "Mumbai, MH", clubs: 46, members: 4190, mrr: 298000, sharePct: 23.9 },
  { city: "Delhi NCR / Gurugram", clubs: 42, members: 5140, mrr: 284000, sharePct: 22.8 },
  { city: "Hyderabad, TS", clubs: 31, members: 2680, mrr: 158000, sharePct: 12.7 },
  { city: "Pune, MH", clubs: 22, members: 1710, mrr: 94000, sharePct: 7.6 },
  { city: "Chennai, TN", clubs: 17, members: 1290, mrr: 69000, sharePct: 5.5 },
];

const NAV_ITEMS: DashboardNavItem[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "gyms", label: "Gym Management", icon: Building2, badge: "6" },
  { id: "plans", label: "SaaS Plans", icon: Layers },
  { id: "subscriptions", label: "Subscriptions", icon: Repeat },
  { id: "payments", label: "Platform Payments", icon: CreditCard },
  { id: "analytics", label: "Revenue Analytics", icon: ChartNoAxesCombined },
  { id: "tickets", label: "Support Tickets", icon: LifeBuoy, badge: "2" },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "audit", label: "Audit Logs", icon: FileText },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function SuperAdminDashboardPage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<"30d" | "90d" | "6m">("6m");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const [isLiveApi, setIsLiveApi] = useState(false);
  const [gyms, setGyms] = useState<GymTenant[]>(MOCK_GYM_TENANTS);
  const [saasPlans, setSaasPlans] = useState<SaasPlan[]>(SAAS_PLANS);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(MOCK_AUDIT_LOGS);
  const [tickets, setTickets] = useState<SupportTicket[]>(MOCK_SUPPORT_TICKETS);
  const [platformPayments, setPlatformPayments] = useState<PlatformPaymentItem[]>(INITIAL_PLATFORM_PAYMENTS);
  const [subStatusFilter, setSubStatusFilter] = useState<string>("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>("all");
  const [paymentModeFilter, setPaymentModeFilter] = useState<string>("all");
  const [receiptPreview, setReceiptPreview] = useState<PlatformPaymentItem | null>(null);

  useEffect(() => {
    const session = getAuthSession();
    if (!session?.accessToken || session.accessToken.startsWith("demo-") || !session.user.isPlatformUser) return;

    let cancelled = false;
    (async () => {
      try {
        const [liveTenants, livePlans, liveLogs] = await Promise.all([
          platformApi.listTenants(),
          platformApi.listPublicPlans(),
          platformApi.listAuditLogs(),
        ]);
        if (cancelled) return;
        setGyms(liveTenants);
        if (livePlans.length > 0) setSaasPlans(livePlans);
        setAuditLogs(liveLogs);
        setIsLiveApi(true);
      } catch {
        // Fallback to demo data
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);
  const [addGymOpen, setAddGymOpen] = useState(false);
  const [newGymName, setNewGymName] = useState("");
  const [newGymOwner, setNewGymOwner] = useState("");
  const [newGymCity, setNewGymCity] = useState("");
  const [newGymPlan, setNewGymPlan] = useState<GymTenant["planName"]>("Growth");

  const [integrations, setIntegrations] = useState([
    { id: "int-1", name: "Payment Gateway Adapter (Demo)", category: "Billing", enabled: true },
    { id: "int-2", name: "Turnstile Gate Webhook Bridge", category: "Hardware", enabled: true },
    { id: "int-3", name: "Automated SMS & Push Dispatch", category: "Messaging", enabled: true },
    { id: "int-4", name: "Accounting ERP Export", category: "Finance", enabled: false },
  ]);

  const filteredGyms = useMemo(() => {
    return gyms.filter((g) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        !q ||
        g.name.toLowerCase().includes(q) ||
        g.ownerName.toLowerCase().includes(q) ||
        g.city.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "all" || g.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [gyms, searchQuery, statusFilter]);

  const chartSeries = useMemo(() => {
    if (dateRange === "30d") return PLATFORM_REVENUE_SERIES.slice(-2);
    if (dateRange === "90d") return PLATFORM_REVENUE_SERIES.slice(-4);
    return PLATFORM_REVENUE_SERIES;
  }, [dateRange]);

  const totalMembers = gyms.reduce((acc, g) => acc + g.membersCount, 0);
  const activeGyms = gyms.filter((g) => g.status === "active").length;
  const inactiveGyms = gyms.filter((g) => g.status === "inactive").length;

  const handleAddGym = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGymName.trim() || !newGymOwner.trim()) return;
    const planPrices = { Starter: 1999, Growth: 3999, Professional: 7999, Enterprise: 15999 };
    const created: GymTenant = {
      id: `gym-${Date.now()}`,
      name: newGymName.trim(),
      ownerName: newGymOwner.trim(),
      ownerEmail: `${newGymOwner.trim().toLowerCase().replace(/\s+/g, ".")}@example.com`,
      city: newGymCity.trim() || "Bengaluru, KA",
      branchesCount: 1,
      membersCount: 120,
      planName: newGymPlan,
      status: "active",
      mrr: planPrices[newGymPlan],
      joinedAt: "2026-12-11",
      lastActive: "Just now",
    };
    setGyms((prev) => [created, ...prev]);
    setNewGymName("");
    setNewGymOwner("");
    setNewGymCity("");
    setAddGymOpen(false);
    showToast({
      title: "Gym tenant added (Demo)",
      description: `${created.name} added to local mock directory.`,
      variant: "success",
    });
  };

  const toggleGymStatus = async (id: string) => {
    const target = gyms.find((g) => g.id === id);
    if (!target) return;
    const nextStatus = target.status === "active" ? "inactive" : "active";

    if (isLiveApi) {
      try {
        await platformApi.updateTenantStatus(
          id,
          nextStatus === "active" ? "ACTIVE" : "SUSPENDED",
        );
      } catch (err) {
        showToast({
          title: "Status update failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
        return;
      }
    }

    setGyms((prev) =>
      prev.map((g) => (g.id === id ? { ...g, status: nextStatus } : g)),
    );
    showToast({
      title: isLiveApi ? "Tenant status updated via API" : "Tenant status updated (Demo)",
      variant: "info",
    });
  };

  const resolveTicket = (id: string) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "resolved" } : t))
    );
    showToast({ title: `Ticket ${id} marked resolved`, variant: "success" });
  };

  return (
    <DashboardShell
      roleLabel="Super Admin Console"
      userName="FitFlow India Admin"
      userTitle="SaaS Operations"
      navItems={NAV_ITEMS}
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
            aria-label="Select date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as "30d" | "90d" | "6m")}
            className="h-9 text-xs"
          >
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="6m">Last 6 Months</option>
          </Select>
          <Button size="sm" onClick={() => setAddGymOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Add Gym</span>
          </Button>
        </div>
      }
    >
      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">Platform Overview</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Multi-tenant SaaS telemetry across registered fitness brands (Illustrative mock data).
              </p>
            </div>
            <Badge variant="lime">Demo Environment</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Registered Gyms"
              value={String(gyms.length + 206)}
              delta="+14 this month"
              icon={Building2}
              hint={`${activeGyms} shown active`}
            />
            <StatCard
              label="Active / Inactive Gyms"
              value={`${activeGyms + 194} / ${inactiveGyms + 11}`}
              delta="94.6% retention"
              icon={CheckCircle2}
              hint="Sample tenant health"
            />
            <StatCard
              label="Total Platform Members"
              value={formatNumber(totalMembers + 42800)}
              delta="+6.8% MoM"
              icon={Users}
              hint="Across all clubs"
            />
            <StatCard
              label="MRR / ARR (Demo)"
              value={`${formatCurrency(1245000)} / ${formatCurrency(14940000)}`}
              delta="Churn 1.8%"
              icon={TrendingUp}
              hint="Illustrative SaaS run-rate"
            />
          </div>

          {/* Charts */}
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    Platform MRR Growth
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Monthly recurring SaaS revenue ({dateRange})
                  </p>
                </div>
                <Badge variant="success">+18.4% trend</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                    <XAxis dataKey="month" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#17201C",
                        borderColor: "#29352E",
                        borderRadius: "12px",
                        color: "#F8FAF7",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="mrr"
                      stroke="#B7F34A"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#B7F34A" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-5 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    Gym Distribution by Plan
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">Active SaaS subscriptions</p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={GYM_PLAN_DISTRIBUTION}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                    <XAxis dataKey="name" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#17201C",
                        borderColor: "#29352E",
                        borderRadius: "12px",
                        color: "#F8FAF7",
                      }}
                    />
                    <Bar dataKey="gyms" radius={[8, 8, 0, 0]}>
                      {GYM_PLAN_DISTRIBUTION.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Recent registrations & transactions */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Recent Gym Registrations
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab("gyms")}>
                  View all
                </Button>
              </div>
              <div className="space-y-2.5">
                {gyms.slice(0, 4).map((g) => (
                  <div
                    key={g.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-main)]">{g.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {g.ownerName} • {g.city} • {g.branchesCount} branches
                      </p>
                    </div>
                    <Badge
                      variant={
                        g.status === "active"
                          ? "success"
                          : g.status === "trial"
                          ? "info"
                          : "error"
                      }
                    >
                      {g.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-[var(--text-main)]">
                  Recent Platform Transactions (Demo)
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab("payments")}>
                  View all
                </Button>
              </div>
              <div className="space-y-2.5">
                {gyms
                  .filter((g) => g.mrr > 0)
                  .slice(0, 4)
                  .map((g) => (
                    <div
                      key={g.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-main)]">{g.name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {g.planName} Plan • {g.joinedAt}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#39C977]">
                        {formatCurrency(g.mrr)}
                      </span>
                    </div>
                  ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* GYM MANAGEMENT */}
      {activeTab === "gyms" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">Gym Management</h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Manage registered clubs, plans, and tenant activation status.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter gyms by status"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="trial">Trial</option>
                <option value="inactive">Inactive</option>
              </Select>
              <Button onClick={() => setAddGymOpen(true)}>
                <Plus className="h-4 w-4" />
                Register Gym Tenant
              </Button>
            </div>
          </div>

          <Card className="overflow-hidden">
            {filteredGyms.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={Building2}
                  title="No matching gym tenants"
                  description="Adjust your search query or status filter to see registered clubs."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                    <tr>
                      <th className="px-5 py-3.5">Gym & Owner</th>
                      <th className="px-5 py-3.5">Location</th>
                      <th className="px-5 py-3.5">Plan</th>
                      <th className="px-5 py-3.5">Branches</th>
                      <th className="px-5 py-3.5">Members</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {filteredGyms.map((g) => (
                      <tr key={g.id} className="hover:bg-[var(--bg-elevated)]/40">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--text-main)]">{g.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{g.ownerName}</p>
                        </td>
                        <td className="px-5 py-3.5 text-[var(--text-secondary)]">{g.city}</td>
                        <td className="px-5 py-3.5">
                          <Badge variant="lime">{g.planName}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-[var(--text-main)]">{g.branchesCount}</td>
                        <td className="px-5 py-3.5 text-[var(--text-main)]">{formatNumber(g.membersCount)}</td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              g.status === "active"
                                ? "success"
                                : g.status === "trial"
                                ? "info"
                                : "error"
                            }
                          >
                            {g.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleGymStatus(g.id)}
                          >
                            {g.status === "active" ? "Deactivate" : "Activate"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* SAAS PLANS */}
      {activeTab === "plans" && (
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">SaaS Plans</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Configurable platform tiers across all gym tenants (Illustrative pricing).
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {saasPlans.map((plan) => (
              <Card key={plan.id} className="p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[var(--text-main)]">{plan.name}</h2>
                    {plan.recommended && <Badge variant="lime">Popular</Badge>}
                  </div>
                  <p className="mt-2 text-2xl font-extrabold text-[var(--text-main)]">
                    {formatCurrency(plan.monthlyPrice)}
                    <span className="text-xs font-normal text-[var(--text-secondary)]"> /mo</span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--accent-text)]">
                    {plan.activeGyms} active gyms • {plan.maxBranches}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[var(--border-color)] pt-3 text-xs text-[var(--text-secondary)]">
                    {plan.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-5 w-full"
                  onClick={() =>
                    showToast({
                      title: `${plan.name} tier editor opened (Demo)`,
                      description: "Plan edits are simulated in frontend state.",
                      variant: "info",
                    })
                  }
                >
                  Configure Tier
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* SUBSCRIPTIONS — Tenant Plans, Renewals & Lifecycle */}
      {activeTab === "subscriptions" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Tenant Subscriptions & Renewals
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                Track active SaaS plans, trial conversions, renewal dates, and monthly churn across gyms.
              </p>
            </div>
            <Select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="sm:w-44 h-9 text-xs"
            >
              <option value="all">All Subscriptions</option>
              <option value="active">Active</option>
              <option value="trial">In Trial</option>
              <option value="inactive">Inactive / Paused</option>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Active Paid Gyms"
              value={String(gyms.filter((g) => g.status === "active").length + 194)}
              delta="93.4% retention"
              deltaType="positive"
              icon={Repeat}
            />
            <StatCard
              label="Active Trials"
              value={String(gyms.filter((g) => g.status === "trial").length + 13)}
              delta="74% conversion"
              deltaType="positive"
              icon={Users}
            />
            <StatCard label="Renewals Next 7 Days" value="14 Clubs" delta="₹68,400 due" deltaType="neutral" icon={TrendingUp} />
            <StatCard label="Monthly Churn Rate" value="1.8%" delta="-0.4% MoM" deltaType="positive" icon={ShieldAlert} />
          </div>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-[var(--text-main)] mb-4">
              New Subscriptions vs. Churned Gyms
            </h2>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                  <XAxis dataKey="month" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#17201C",
                      borderColor: "#29352E",
                      borderRadius: "12px",
                      color: "#F8FAF7",
                    }}
                  />
                  <Bar dataKey="newSubs" name="New Gyms" fill="#B7F34A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="churn" name="Churned" fill="#F06464" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Gym Brand</th>
                    <th className="px-5 py-3.5">Subscribed Tier</th>
                    <th className="px-5 py-3.5">Billing Cycle</th>
                    <th className="px-5 py-3.5">Next Renewal</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Lifecycle Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {gyms
                    .filter((g) => subStatusFilter === "all" || g.status === subStatusFilter)
                    .map((g, idx) => (
                      <tr key={g.id} className="hover:bg-[var(--bg-elevated)]/40">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--text-main)]">{g.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{g.city}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="lime">{g.planName}</Badge>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                          {idx % 2 === 0 ? "Annual (Prepaid)" : "Monthly AutoPay"}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                          {idx % 2 === 0 ? "12 Apr 2027" : "11 Jan 2027"}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              g.status === "active"
                                ? "success"
                                : g.status === "trial"
                                ? "info"
                                : "warning"
                            }
                          >
                            {g.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setGyms((prev) =>
                                prev.map((item) =>
                                  item.id === g.id
                                    ? {
                                        ...item,
                                        status: "active",
                                        planName: item.planName === "Starter" ? "Growth" : "Professional",
                                        mrr: item.planName === "Starter" ? 3999 : 7999,
                                      }
                                    : item
                                )
                              );
                              showToast({
                                title: `Subscription Updated: ${g.name}`,
                                description: "Plan activated/upgraded in demo state.",
                                variant: "success",
                              });
                            }}
                          >
                            {g.status === "trial" ? "Convert to Paid" : "Upgrade Tier"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* PLATFORM PAYMENTS — Razorpay / UPI / NEFT SaaS Settlement & GST Ledger */}
      {activeTab === "payments" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Platform Payments & 18% GST Settlements
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                B2B SaaS collections, GST invoice records, UPI AutoPay mandates, and failed payout retries.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                value={paymentModeFilter}
                onChange={(e) => setPaymentModeFilter(e.target.value)}
                className="w-40 h-9 text-xs"
              >
                <option value="all">All Modes</option>
                <option value="UPI AutoPay">UPI AutoPay</option>
                <option value="NEFT">NEFT</option>
                <option value="Corporate Card">Corporate Card</option>
                <option value="Razorpay NetBanking">Razorpay NetBanking</option>
              </Select>
              <Select
                value={paymentStatusFilter}
                onChange={(e) => setPaymentStatusFilter(e.target.value)}
                className="w-36 h-9 text-xs"
              >
                <option value="all">All Status</option>
                <option value="settled">Settled</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Gross Collected (Ledger)"
              value={formatCurrency(
                platformPayments
                  .filter((p) => p.status === "settled")
                  .reduce((s, p) => s + p.totalAmount, 0)
              )}
              delta="Settled in bank"
              deltaType="positive"
              icon={IndianRupee}
            />
            <StatCard
              label="18% GST Collected"
              value={formatCurrency(
                platformPayments
                  .filter((p) => p.status === "settled")
                  .reduce((s, p) => s + p.gstAmount, 0)
              )}
              delta="SAC 998314 SaaS"
              deltaType="neutral"
              icon={FileText}
            />
            <StatCard
              label="Pending / Failed Queue"
              value={formatCurrency(
                platformPayments
                  .filter((p) => p.status !== "settled")
                  .reduce((s, p) => s + p.totalAmount, 0)
              )}
              delta={`${platformPayments.filter((p) => p.status !== "settled").length} invoices`}
              deltaType="warning"
              icon={RefreshCw}
            />
            <StatCard label="AutoPay Success Rate" value="98.6%" delta="Razorpay / UPI" deltaType="positive" icon={CreditCard} />
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Txn & GST Invoice</th>
                    <th className="px-5 py-3.5">Gym Tenant</th>
                    <th className="px-5 py-3.5">Payment Mode</th>
                    <th className="px-5 py-3.5">Base + 18% GST</th>
                    <th className="px-5 py-3.5">Total Paid</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {platformPayments
                    .filter((p) => {
                      const matchesMode = paymentModeFilter === "all" || p.mode === paymentModeFilter;
                      const matchesStatus = paymentStatusFilter === "all" || p.status === paymentStatusFilter;
                      const matchesQ =
                        !searchQuery.trim() ||
                        p.gymName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        p.id.toLowerCase().includes(searchQuery.toLowerCase());
                      return matchesMode && matchesStatus && matchesQ;
                    })
                    .map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--bg-elevated)]/40">
                        <td className="px-5 py-3.5">
                          <p className="font-mono text-xs font-semibold text-[var(--text-main)]">{p.id}</p>
                          <p className="text-[11px] text-[var(--text-secondary)]">{p.invoiceNo} • {p.paidAt}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--text-main)]">{p.gymName}</p>
                          <p className="text-xs text-[var(--text-secondary)]">{p.planName} • {p.period}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs font-medium">{p.mode}</td>
                        <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                          {formatCurrency(p.baseAmount)} + {formatCurrency(p.gstAmount)}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[var(--text-main)]">
                          {formatCurrency(p.totalAmount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={
                              p.status === "settled"
                                ? "success"
                                : p.status === "pending"
                                ? "warning"
                                : "error"
                            }
                          >
                            {p.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {p.status !== "settled" ? (
                            <Button
                              size="sm"
                              onClick={() => {
                                setPlatformPayments((prev) =>
                                  prev.map((row) =>
                                    row.id === p.id ? { ...row, status: "settled" } : row
                                  )
                                );
                                showToast({
                                  title: `Payment Settled: ${p.invoiceNo}`,
                                  description: `Marked ${formatCurrency(p.totalAmount)} as settled (Demo).`,
                                  variant: "success",
                                });
                              }}
                            >
                              Mark Settled
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => setReceiptPreview(p)}>
                              GST Receipt
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* REVENUE ANALYTICS — MRR/ARR Growth, Tier Revenue Share & City Breakdown */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Platform Revenue Analytics (INR)
              </h1>
              <p className="text-sm text-[var(--text-secondary)]">
                MRR & ARR expansion curves, revenue split by SaaS tier, and Indian city-wise performance.
              </p>
            </div>
            <div className="flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-1">
              {(["30d", "90d", "6m"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDateRange(r)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                    dateRange === r
                      ? "bg-[#B7F34A] text-[#0B0F0E] font-semibold"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  {r.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Monthly Recurring Revenue" value="₹12,45,000" delta="+8.9% MoM" deltaType="positive" icon={IndianRupee} />
            <StatCard label="Annual Run Rate (ARR)" value="₹1.49 Cr" delta="₹1,49,40,000/yr" deltaType="positive" icon={TrendingUp} />
            <StatCard label="Avg Revenue / Gym (ARPG)" value="₹5,872" delta="+₹340 vs Q3" deltaType="positive" icon={ChartNoAxesCombined} />
            <StatCard label="Net Revenue Retention" value="108.4%" delta="Expansion > Churn" deltaType="positive" icon={CheckCircle2} />
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-7 p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[var(--text-main)]">
                    MRR Growth Trajectory (INR)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Recurring platform revenue curve over selected window
                  </p>
                </div>
                <Badge variant="lime">{dateRange.toUpperCase()}</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartSeries}>
                    <defs>
                      <linearGradient id="adminMrrGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B7F34A" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#B7F34A" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                    <XAxis dataKey="month" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#A6B0A8"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#17201C",
                        borderColor: "#29352E",
                        borderRadius: "12px",
                        color: "#F8FAF7",
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                    />
                    <Area type="monotone" dataKey="mrr" name="MRR" stroke="#B7F34A" strokeWidth={2.5} fill="url(#adminMrrGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-5 p-5">
              <h2 className="text-base font-semibold text-[var(--text-main)] mb-1">
                MRR Share by SaaS Tier
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mb-4">
                Monthly recurring revenue per plan category
              </p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={PLAN_REVENUE_CONTRIBUTION}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                    <XAxis dataKey="tier" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis
                      stroke="#A6B0A8"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#17201C",
                        borderColor: "#29352E",
                        borderRadius: "12px",
                        color: "#F8FAF7",
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                    />
                    <Bar dataKey="revenue" name="Monthly Revenue" radius={[8, 8, 0, 0]}>
                      {PLAN_REVENUE_CONTRIBUTION.map((entry) => (
                        <Cell key={entry.tier} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="border-b border-[var(--border-color)] px-5 py-3.5 flex items-center justify-between">
              <h3 className="font-semibold text-[var(--text-main)]">
                City-Wise Platform Revenue Breakdown (India)
              </h3>
              <Badge variant="default">6 Metro Hubs</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Metro / Hub</th>
                    <th className="px-5 py-3.5">Active Clubs</th>
                    <th className="px-5 py-3.5">Hosted Members</th>
                    <th className="px-5 py-3.5">Monthly SaaS MRR</th>
                    <th className="px-5 py-3.5">Platform Share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {CITY_PLATFORM_REVENUE.map((row) => (
                    <tr key={row.city} className="hover:bg-[var(--bg-elevated)]/40">
                      <td className="px-5 py-3.5 font-semibold text-[var(--text-main)]">{row.city}</td>
                      <td className="px-5 py-3.5">{row.clubs}</td>
                      <td className="px-5 py-3.5">{formatNumber(row.members)}</td>
                      <td className="px-5 py-3.5 font-bold text-[#B7F34A]">{formatCurrency(row.mrr)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                            <div className="h-full bg-[#B7F34A]" style={{ width: `${row.sharePct * 3}%` }} />
                          </div>
                          <span className="text-xs text-[var(--text-secondary)]">{row.sharePct}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* SUPPORT TICKETS */}
      {activeTab === "tickets" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Support Tickets</h1>
          <div className="space-y-3">
            {tickets.map((t) => (
              <Card key={t.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[var(--text-secondary)]">{t.id}</span>
                    <Badge variant={t.priority === "high" ? "error" : t.priority === "medium" ? "warning" : "info"}>
                      {t.priority}
                    </Badge>
                    <Badge variant={t.status === "resolved" ? "success" : "default"}>{t.status}</Badge>
                  </div>
                  <p className="mt-1.5 text-base font-semibold text-[var(--text-main)]">{t.subject}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {t.gymName} • Assigned to {t.assignee} • {t.createdAt}
                  </p>
                </div>
                {t.status !== "resolved" && (
                  <Button size="sm" onClick={() => resolveTicket(t.id)}>
                    Mark Resolved
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* INTEGRATIONS */}
      {activeTab === "integrations" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Platform Integrations (Demo)</h1>
          <div className="grid gap-4 md:grid-cols-2">
            {integrations.map((intg) => (
              <Card key={intg.id} className="p-5 flex items-center justify-between gap-4">
                <div>
                  <Badge variant="default">{intg.category}</Badge>
                  <h2 className="mt-2 text-base font-semibold text-[var(--text-main)]">{intg.name}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Simulated connector toggle</p>
                </div>
                <Button
                  variant={intg.enabled ? "primary" : "outline"}
                  size="sm"
                  onClick={() => {
                    setIntegrations((prev) =>
                      prev.map((item) =>
                        item.id === intg.id ? { ...item, enabled: !item.enabled } : item
                      )
                    );
                    showToast({ title: `${intg.name} toggled`, variant: "info" });
                  }}
                >
                  {intg.enabled ? "Enabled" : "Disabled"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Audit Logs</h1>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Actor</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-5 py-3.5 font-mono text-xs text-[var(--text-secondary)]">{log.timestamp}</td>
                      <td className="px-5 py-3.5 font-medium">{log.actor}</td>
                      <td className="px-5 py-3.5"><Badge>{log.role}</Badge></td>
                      <td className="px-5 py-3.5">{log.action}</td>
                      <td className="px-5 py-3.5 text-[var(--text-secondary)]">{log.target}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === "settings" && (
        <div className="space-y-5 max-w-2xl">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Platform Settings</h1>
          <Card className="p-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Platform Display Name</label>
              <Input defaultValue="FitFlow Cloud SaaS" className="mt-1.5" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Support Email (Placeholder)</label>
              <Input defaultValue="support@fitflow.example" className="mt-1.5" />
            </div>
            <Button
              onClick={() =>
                showToast({
                  title: "Settings saved (Frontend Demo)",
                  description: "Configuration persisted for this browser session.",
                  variant: "success",
                })
              }
            >
              Save Platform Settings
            </Button>
          </Card>
        </div>
      )}

      {/* Add Gym Modal */}
      <Modal
        open={addGymOpen}
        onClose={() => setAddGymOpen(false)}
        title="Register New Gym Tenant"
        subtitle="Creates a simulated gym brand in local mock state."
      >
        <form onSubmit={handleAddGym} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Gym Brand Name</label>
            <Input
              value={newGymName}
              onChange={(e) => setNewGymName(e.target.value)}
              placeholder="e.g. Summit Barbell Club"
              required
              className="mt-1.5"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Owner Name</label>
            <Input
              value={newGymOwner}
              onChange={(e) => setNewGymOwner(e.target.value)}
              placeholder="e.g. Siddharth Rao"
              required
              className="mt-1.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">City</label>
              <Input
                value={newGymCity}
                onChange={(e) => setNewGymCity(e.target.value)}
                placeholder="Bengaluru, KA"
                className="mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">SaaS Plan</label>
              <Select
                value={newGymPlan}
                onChange={(e) => setNewGymPlan(e.target.value as GymTenant["planName"])}
                className="mt-1.5 w-full"
              >
                <option value="Starter">Starter</option>
                <option value="Growth">Growth</option>
                <option value="Professional">Professional</option>
                <option value="Enterprise">Enterprise</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddGymOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Tenant</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(receiptPreview)}
        onClose={() => setReceiptPreview(null)}
        title={receiptPreview ? `SaaS GST Tax Invoice • ${receiptPreview.invoiceNo}` : "GST Tax Invoice"}
      >
        {receiptPreview && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-[var(--bg-elevated)] p-4 border border-[var(--border-color)] space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Tenant Club</span>
                <span className="font-semibold text-[var(--text-main)]">{receiptPreview.gymName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Tier & Period</span>
                <span>{receiptPreview.planName} • {receiptPreview.period}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Payment Mode</span>
                <span>{receiptPreview.mode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Base Fee</span>
                <span>{formatCurrency(receiptPreview.baseAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">IGST / CGST+SGST (18%)</span>
                <span>{formatCurrency(receiptPreview.gstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-color)] pt-2">
                <span className="font-semibold">Total Settled</span>
                <span className="font-bold text-[#B7F34A]">{formatCurrency(receiptPreview.totalAmount)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setReceiptPreview(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  showToast({
                    title: "GST Tax Invoice Downloaded",
                    description: `${receiptPreview.invoiceNo}.pdf ready (Demo).`,
                    variant: "success",
                  });
                  setReceiptPreview(null);
                }}
              >
                Download GST PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

