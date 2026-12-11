"use client";

import React, { useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarDays,
  CreditCard,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { Badge, Button, Card, StatCard } from "@/components/ui/primitives";
import {
  HOURLY_ATTENDANCE_SERIES,
  MOCK_CLASSES,
  MOCK_TRAINERS,
  OWNER_REVENUE_SERIES,
} from "@/mock-data/gym-data";
import { Branch, Member, PaymentTransaction } from "@/types/fitflow";
import { formatCurrency } from "@/lib/utils";

interface OwnerOverviewProps {
  tenantName: string;
  selectedBranch: string;
  branches: Branch[];
  members: Member[];
  payments: PaymentTransaction[];
  occupancyCount: number;
  capacityTotal: number;
  onNavigate: (tab: string) => void;
  onSelectMember: (member: Member) => void;
}

export function OwnerOverview({
  tenantName,
  selectedBranch,
  branches,
  members,
  payments,
  occupancyCount,
  capacityTotal,
  onNavigate,
  onSelectMember,
}: OwnerOverviewProps) {
  const isOverall = selectedBranch === "all";
  const activeBranch = isOverall
    ? null
    : branches.find((b) => b.name === selectedBranch) ?? null;

  const totalClubRevenue =
    branches.reduce((sum, b) => sum + b.monthlyRevenue, 0) || 845000;
  const totalClubMembers =
    branches.reduce((sum, b) => sum + b.activeMembers, 0) || 1840;
  const totalClubCapacity =
    branches.reduce((sum, b) => sum + b.capacity, 0) || 415;

  const revenueRatio = activeBranch
    ? activeBranch.monthlyRevenue / totalClubRevenue
    : 1;
  const capacityRatio = activeBranch
    ? activeBranch.capacity / totalClubCapacity
    : 1;

  const branchMonthlyRevenue = activeBranch
    ? activeBranch.monthlyRevenue
    : totalClubRevenue;
  const branchActiveMembers = activeBranch
    ? activeBranch.activeMembers
    : totalClubMembers;
  const branchTotalMembers = Math.round(branchActiveMembers / 0.92);
  const branchAttendanceToday = Math.max(
    18,
    Math.round(342 * capacityRatio),
  );

  const expiringMembers = members.filter((m) => m.status === "expiring");
  const pendingTotal = payments
    .filter((p) => p.status === "pending")
    .reduce((acc, p) => acc + p.amount, 0);

  const branchTrainers = useMemo(
    () =>
      isOverall
        ? MOCK_TRAINERS
        : MOCK_TRAINERS.filter((t) => t.branchName === selectedBranch),
    [isOverall, selectedBranch],
  );

  const branchClasses = useMemo(
    () =>
      isOverall
        ? MOCK_CLASSES
        : MOCK_CLASSES.filter((c) => c.branchName === selectedBranch),
    [isOverall, selectedBranch],
  );

  const scopedRevenueSeries = useMemo(
    () =>
      OWNER_REVENUE_SERIES.map((pt) => ({
        ...pt,
        revenue: Math.round(pt.revenue * revenueRatio),
        expenses: Math.round(pt.expenses * revenueRatio),
      })),
    [revenueRatio],
  );

  const scopedHourlySeries = useMemo(
    () =>
      HOURLY_ATTENDANCE_SERIES.map((pt) => ({
        ...pt,
        checkIns: Math.max(4, Math.round(pt.checkIns * capacityRatio)),
      })),
    [capacityRatio],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-main)]">
              {isOverall ? "Overall Gym Business Overview" : `${selectedBranch} — Branch Overview`}
            </h1>
            <Badge variant={isOverall ? "lime" : "info"}>
              {isOverall ? `All ${branches.length} Branches` : activeBranch?.city ?? "Single Branch"}
            </Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {isOverall
              ? `${tenantName} • Consolidated metrics across all branches (Illustrative mock data).`
              : `${tenantName} • Showing dedicated metrics for ${selectedBranch} (${activeBranch?.address ?? ""}).`}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onNavigate("reports")}>
            Export Summary
          </Button>
          <Button size="sm" onClick={() => onNavigate("members")}>
            <UserPlus className="h-3.5 w-3.5" />
            Manage Members
          </Button>
        </div>
      </div>

      {/* 8 Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Members"
          value={String(branchTotalMembers)}
          delta={isOverall ? "All branches combined" : selectedBranch}
          icon={Users}
        />
        <StatCard
          label="Active Members"
          value={String(branchActiveMembers)}
          delta="92.0% active rate"
          icon={UserCheck}
        />
        <StatCard
          label="Expiring Soon"
          value={String(expiringMembers.length)}
          delta={expiringMembers.length > 0 ? "Renewal follow-up" : "All current"}
          deltaType={expiringMembers.length > 0 ? "warning" : "positive"}
          icon={AlertTriangle}
        />
        <StatCard
          label="Today's Attendance"
          value={String(branchAttendanceToday)}
          delta={isOverall ? "Combined footfall" : "Branch footfall"}
          icon={Activity}
        />
        <StatCard
          label="Monthly Revenue"
          value={formatCurrency(branchMonthlyRevenue)}
          delta={isOverall ? "+11.2% MoM (Overall)" : `${Math.round(revenueRatio * 100)}% of club revenue`}
          icon={TrendingUp}
        />
        <StatCard
          label="Pending Payments"
          value={formatCurrency(pendingTotal)}
          delta={`${payments.filter((p) => p.status === "pending").length} open invoices`}
          deltaType={pendingTotal > 0 ? "warning" : "positive"}
          icon={Wallet}
        />
        <StatCard
          label="Active Trainers"
          value={String(branchTrainers.length)}
          delta={`${branchTrainers.reduce((s, t) => s + t.sessionsThisMonth, 0)} PT sessions/mo`}
          icon={UserCheck}
        />
        <StatCard
          label="Current Occupancy"
          value={`${occupancyCount} / ${capacityTotal}`}
          delta={`${Math.round((occupancyCount / capacityTotal) * 100)}% capacity`}
          deltaType="neutral"
          icon={CreditCard}
        />
      </div>

      {/* Revenue + Hourly Attendance Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Revenue & Operating Expense
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {isOverall ? "6-month consolidated aggregate" : `6-month trend — ${selectedBranch}`}
              </p>
            </div>
            <Badge variant="lime">{isOverall ? "Overall" : selectedBranch}</Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scopedRevenueSeries}>
                <defs>
                  <linearGradient id="ownerRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B7F34A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#B7F34A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                <XAxis dataKey="month" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    backgroundColor: "#17201C",
                    borderColor: "#29352E",
                    borderRadius: "12px",
                    color: "#F8FAF7",
                  }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#B7F34A" strokeWidth={2.5} fill="url(#ownerRevGrad)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#65A8FF" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Today&apos;s Hourly Check-Ins
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {isOverall ? "Combined peak window: 5 PM – 7 PM" : `${selectedBranch} hourly footfall`}
              </p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scopedHourlySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                <XAxis dataKey="hour" stroke="#A6B0A8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#A6B0A8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#17201C",
                    borderColor: "#29352E",
                    borderRadius: "12px",
                    color: "#F8FAF7",
                  }}
                />
                <Bar dataKey="checkIns" name="Check-ins" fill="#B7F34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Bottom 4 summary widgets */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Expiring Memberships */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[var(--text-main)]">Expiring Soon</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("memberships")}>
              Renewal Queue
            </Button>
          </div>
          <div className="space-y-2.5">
            {expiringMembers.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                No expiring memberships in {selectedBranch}.
              </p>
            ) : (
              expiringMembers.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onSelectMember(m)}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5 cursor-pointer hover:border-[#B7F34A]/40"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">{m.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {m.branchName} • {m.planName} • Expires {m.expiryDate}
                    </p>
                  </div>
                  <Badge variant="warning">Due {formatCurrency(m.pendingBalance || 1999)}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Payments */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[var(--text-main)]">Recent Payments</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("payments")}>
              All Payments
            </Button>
          </div>
          <div className="space-y-2.5">
            {payments.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                No recent transactions recorded for {selectedBranch}.
              </p>
            ) : (
              payments.slice(0, 4).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">{p.memberName}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {p.branchName} • {p.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--text-main)]">{formatCurrency(p.amount)}</p>
                    <Badge variant={p.status === "paid" ? "success" : "warning"}>{p.status}</Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Upcoming Classes */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[var(--text-main)]">Upcoming Classes</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("classes")}>
              Schedule
            </Button>
          </div>
          <div className="space-y-2.5">
            {branchClasses.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                No upcoming classes scheduled in {selectedBranch}.
              </p>
            ) : (
              branchClasses.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-4 w-4 text-[#B7F34A]" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-main)]">{c.title}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {c.dayTime} • {c.trainerName}
                      </p>
                    </div>
                  </div>
                  <Badge variant="lime">
                    {c.booked}/{c.capacity}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Trainer Activity */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[var(--text-main)]">Trainer Activity</h2>
            <Button variant="ghost" size="sm" onClick={() => onNavigate("trainers")}>
              Roster
            </Button>
          </div>
          <div className="space-y-2.5">
            {branchTrainers.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                No trainers assigned directly to {selectedBranch}.
              </p>
            ) : (
              branchTrainers.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">{t.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {t.branchName} • {t.assignedMembers} clients • {t.sessionsThisMonth} sessions/mo
                    </p>
                  </div>
                  <Badge variant={t.status === "available" ? "success" : "info"}>
                    {t.status.replace("_", " ")}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
