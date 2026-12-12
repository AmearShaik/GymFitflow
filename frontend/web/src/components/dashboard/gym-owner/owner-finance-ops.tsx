"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  Bell,
  Building2,
  ChartNoAxesCombined,
  CheckCircle2,
  Download,
  Plus,
  TrendingUp,
  Wallet,
  Wrench,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  StatCard,
} from "@/components/ui/primitives";
import { MOCK_BRANCHES, MOCK_EQUIPMENT, MOCK_TRAINERS, OWNER_REVENUE_SERIES } from "@/mock-data/gym-data";
import { Branch, EquipmentItem } from "@/types/fitflow";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

interface ExpenseEntry {
  id: string;
  category: "Facility Rent" | "Staff & Trainer Payroll" | "Utilities" | "Equipment Service" | "Marketing";
  description: string;
  branchName: string;
  date: string;
  amount: number;
  status: "paid" | "scheduled";
}

const INITIAL_EXPENSES: ExpenseEntry[] = [
  {
    id: "exp-1",
    category: "Facility Rent",
    description: "Indiranagar & Koramangala Club Leases",
    branchName: "All Branches",
    date: "2026-12-01",
    amount: 185000,
    status: "paid",
  },
  {
    id: "exp-2",
    category: "Staff & Trainer Payroll",
    description: "December Base Payroll & Front Desk Shift Pay",
    branchName: "All Branches",
    date: "2026-12-05",
    amount: 148000,
    status: "paid",
  },
  {
    id: "exp-3",
    category: "Utilities",
    description: "BESCOM Power, HVAC & Water Supply",
    branchName: "Indiranagar Flagship",
    date: "2026-12-08",
    amount: 34500,
    status: "paid",
  },
  {
    id: "exp-4",
    category: "Equipment Service",
    description: "Cable Crossover Pulley & Treadmill Belt Service",
    branchName: "Koramangala Club",
    date: "2026-12-10",
    amount: 22500,
    status: "scheduled",
  },
  {
    id: "exp-5",
    category: "Marketing",
    description: "New Year Transformation Campaign (Local Ads)",
    branchName: "HSR Layout Studio",
    date: "2026-12-11",
    amount: 25000,
    status: "paid",
  },
];

interface OwnerFinanceOpsProps {
  mode: "finance" | "reports" | "equipment" | "automation" | "branches" | "settings";
  selectedBranch: string;
  branches: Branch[];
  onSelectBranch: (branchName: string) => void;
}

export function OwnerFinanceOps({
  mode,
  selectedBranch,
  branches,
  onSelectBranch,
}: OwnerFinanceOpsProps) {
  const { showToast } = useApp();
  const isOverall = selectedBranch === "all";
  const activeBranch = isOverall
    ? null
    : branches.find((b) => b.name === selectedBranch) ?? null;
  const [expenses, setExpenses] = useState<ExpenseEntry[]>(INITIAL_EXPENSES);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [expCategory, setExpCategory] = useState<ExpenseEntry["category"]>("Utilities");
  const [expDesc, setExpDesc] = useState("");
  const [expBranch, setExpBranch] = useState("Indiranagar Flagship");
  const [expAmount, setExpAmount] = useState("12500");

  const [countedCash, setCountedCash] = useState("6500");
  const [shiftClosed, setShiftClosed] = useState(false);
  const [reportTab, setReportTab] = useState<"pnl" | "branches" | "commissions">("pnl");

  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>(MOCK_EQUIPMENT);
  const [eqBranchFilter, setEqBranchFilter] = useState("all");
  const [eqStatusFilter, setEqStatusFilter] = useState("all");
  const [addEqOpen, setAddEqOpen] = useState(false);
  const [eqName, setEqName] = useState("");
  const [eqZone, setEqZone] = useState("Strength Zone");
  const [eqBranch, setEqBranch] = useState("Indiranagar Flagship");
  const [eqDesc, setEqDesc] = useState("");
  const [eqUnits, setEqUnits] = useState("2");
  const [eqImage, setEqImage] = useState("/images/equipment/power-rack.jpg");

  const [automations, setAutomations] = useState([
    { id: "au-7d", title: "1 Week (-7d) Payment Due & Renewal Alert", channel: "WhatsApp + SMS (+91 Mobile)", active: true },
    { id: "au-3d", title: "3 Days (-3d) Membership Payment Reminder", channel: "WhatsApp + SMS (+91 Mobile)", active: true },
    { id: "au-2d", title: "2 Days (-2d) Pre-Expiry Urgency Alert", channel: "WhatsApp + SMS (+91 Mobile)", active: true },
    { id: "au-1d", title: "1 Day (-1d) Final Payment Alert Before Gate Lock", channel: "WhatsApp + SMS + Push", active: true },
    { id: "au-2", title: "Missed Class Follow-Up Nudge", channel: "Mobile Push", active: true },
    { id: "au-3", title: "7-Day Inactive Member Check-In", channel: "Trainer Alert", active: false },
  ]);

  const totalClubRevenue =
    branches.reduce((sum, b) => sum + b.monthlyRevenue, 0) || 845000;
  const revenueRatio = activeBranch
    ? activeBranch.monthlyRevenue / totalClubRevenue
    : 1;
  const monthlyIncome = activeBranch ? activeBranch.monthlyRevenue : totalClubRevenue;

  const scopedExpenses = useMemo(
    () =>
      isOverall
        ? expenses
        : expenses.filter(
            (e) => e.branchName === selectedBranch || e.branchName === "All Branches",
          ),
    [expenses, isOverall, selectedBranch],
  );

  const totalExpenses = useMemo(
    () =>
      scopedExpenses.reduce(
        (sum, e) =>
          sum +
          (e.branchName === "All Branches" && !isOverall
            ? Math.round(e.amount * revenueRatio)
            : e.amount),
        0,
      ),
    [scopedExpenses, isOverall, revenueRatio],
  );
  const netOperatingProfit = monthlyIncome - totalExpenses;
  const profitMarginPct = monthlyIncome
    ? Math.round((netOperatingProfit / monthlyIncome) * 1000) / 10
    : 0;

  const scopedBranches = useMemo(
    () => (isOverall ? branches : branches.filter((b) => b.name === selectedBranch)),
    [branches, isOverall, selectedBranch],
  );
  const scopedTrainers = useMemo(
    () =>
      isOverall
        ? MOCK_TRAINERS
        : MOCK_TRAINERS.filter((t) => t.branchName === selectedBranch),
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

  const expectedCash = Math.round(6500 * revenueRatio);
  const upiCollections = Math.round(14200 * revenueRatio);
  const cardCollections = Math.round(7800 * revenueRatio);
  const totalDeskClosing = upiCollections + cardCollections + expectedCash;
  const cashVariance = (Number(countedCash) || 0) - expectedCash;

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc.trim()) return;
    const created: ExpenseEntry = {
      id: `exp-${Date.now()}`,
      category: expCategory,
      description: expDesc.trim(),
      branchName: expBranch,
      date: "2026-12-12",
      amount: Number(expAmount) || 0,
      status: "paid",
    };
    setExpenses((prev) => [created, ...prev]);
    setExpDesc("");
    setAddExpenseOpen(false);
    showToast({
      title: "Expense recorded (Demo)",
      description: `${created.category}: ${formatCurrency(created.amount)} added to ledger.`,
      variant: "success",
    });
  };

  const handleDownloadCsv = () => {
    let csv = "";
    if (reportTab === "pnl") {
      csv = [
        "Scope,Line Item,Type,Amount (INR)",
        `"${isOverall ? "Overall" : selectedBranch}",Membership Subscriptions,Income,${Math.round(642000 * revenueRatio)}`,
        `"${isOverall ? "Overall" : selectedBranch}",Personal Training Packages,Income,${Math.round(148000 * revenueRatio)}`,
        `"${isOverall ? "Overall" : selectedBranch}",Studio Classes & Add-ons,Income,${Math.round(55000 * revenueRatio)}`,
        `"${isOverall ? "Overall" : selectedBranch}",Total Operating Expenses,Expense,${totalExpenses}`,
        `"${isOverall ? "Overall" : selectedBranch}",Net Operating Profit,Summary,${netOperatingProfit}`,
      ].join("\n");
    } else if (reportTab === "branches") {
      csv = [
        "Branch,City,Active Members,Occupancy,Capacity,Monthly Revenue (INR)",
        ...scopedBranches.map(
          (b) =>
            `"${b.name}","${b.city}",${b.activeMembers},${b.currentOccupancy},${b.capacity},${b.monthlyRevenue}`,
        ),
      ].join("\n");
    } else {
      csv = [
        "Trainer,Branch,Sessions,Commission Rate %,Estimated Payout (INR)",
        ...scopedTrainers.map(
          (t) =>
            `"${t.name}","${t.branchName}",${t.sessionsThisMonth},${t.commissionRate},${t.monthlyCommission}`,
        ),
      ].join("\n");
    }

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `fitflow-${reportTab}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showToast({
      title: "CSV report downloaded",
      description: `Exported fitflow-${reportTab}-report.csv`,
      variant: "success",
    });
  };

  // DISTINCT VIEW 3: FINANCE (Expenses Ledger + Daily Collections & Cash Closing)
  if (mode === "finance") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Finance, Expenses & Daily Cash Closing
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Log club operating expenses, verify daily UPI/cash drawer totals, and close shifts.
            </p>
          </div>
          <Button onClick={() => setAddExpenseOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Monthly Collections" value={formatCurrency(monthlyIncome)} delta="+11.2% vs Nov" icon={TrendingUp} />
          <StatCard label="Recorded Expenses" value={formatCurrency(totalExpenses)} delta={`${scopedExpenses.length} ledger entries`} deltaType="neutral" icon={Wallet} />
          <StatCard label="Net Cash Surplus" value={formatCurrency(netOperatingProfit)} delta={`${profitMarginPct}% margin`} icon={ChartNoAxesCombined} />
          <StatCard
            label="Today's Desk Closing"
            value={formatCurrency(totalDeskClosing)}
            delta={shiftClosed ? "Reconciled (Demo)" : "Shift Open"}
            deltaType={shiftClosed ? "positive" : "warning"}
            icon={Wallet}
          />
        </div>

        {/* Daily Cash Closing Panel */}
        <Card className="p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-main)]">
                Daily Collections & Cash Drawer Reconciliation
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Verify UPI, card terminal, and physical cash before closing today&apos;s shift.
              </p>
            </div>
            <Badge variant={shiftClosed ? "success" : "warning"}>
              {shiftClosed ? "Shift Closed" : "Pending Reconciliation"}
            </Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-[var(--bg-secondary)] p-3.5">
              <p className="text-xs text-[var(--text-secondary)]">UPI Collections</p>
              <p className="text-lg font-bold mt-1">{formatCurrency(upiCollections)}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-secondary)] p-3.5">
              <p className="text-xs text-[var(--text-secondary)]">Card Terminal</p>
              <p className="text-lg font-bold mt-1">{formatCurrency(cardCollections)}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-secondary)] p-3.5">
              <p className="text-xs text-[var(--text-secondary)]">Expected Cash</p>
              <p className="text-lg font-bold mt-1 text-[#B7F34A]">{formatCurrency(expectedCash)}</p>
            </div>
            <div className="rounded-xl bg-[var(--bg-secondary)] p-3.5">
              <label className="text-xs text-[var(--text-secondary)]">Physical Cash Count (₹)</label>
              <Input
                type="number"
                value={countedCash}
                onChange={(e) => setCountedCash(e.target.value)}
                disabled={shiftClosed}
                className="mt-1 h-8 text-sm font-bold"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-color)] pt-3">
            <p className="text-xs text-[var(--text-secondary)]">
              Cash Drawer Variance:{" "}
              <span
                className={cn(
                  "font-bold",
                  cashVariance === 0 ? "text-[#39C977]" : "text-[#F5B942]",
                )}
              >
                {formatCurrency(cashVariance)}
              </span>
            </p>
            <Button
              size="sm"
              disabled={shiftClosed}
              onClick={() => {
                setShiftClosed(true);
                showToast({
                  title: "Daily cash closing reconciled (Demo)",
                  description: `Counted ₹${countedCash} with variance ${formatCurrency(cashVariance)}.`,
                  variant: "success",
                });
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {shiftClosed ? "Closing Archived (Demo)" : "Reconcile & Close Shift"}
            </Button>
          </div>
        </Card>

        {/* Operating Expenses Table */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              Operating Expense Ledger
            </h2>
            <Badge variant="default">{scopedExpenses.length} Records</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Branch</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {scopedExpenses.map((exp) => {
                  const displayAmt =
                    exp.branchName === "All Branches" && !isOverall
                      ? Math.round(exp.amount * revenueRatio)
                      : exp.amount;
                  return (
                    <tr key={exp.id}>
                      <td className="px-5 py-3 font-medium">
                        <Badge variant="default">{exp.category}</Badge>
                      </td>
                      <td className="px-5 py-3">{exp.description}</td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">{exp.branchName}</td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">{exp.date}</td>
                      <td className="px-5 py-3">
                        <Badge variant={exp.status === "paid" ? "success" : "warning"}>
                          {exp.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-[#F06464]">
                        -{formatCurrency(displayAmt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal open={addExpenseOpen} onClose={() => setAddExpenseOpen(false)} title="Record Operating Expense">
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Category</label>
              <Select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value as ExpenseEntry["category"])}
                className="mt-1.5 w-full"
              >
                <option value="Facility Rent">Facility Rent</option>
                <option value="Staff & Trainer Payroll">Staff & Trainer Payroll</option>
                <option value="Utilities">Utilities</option>
                <option value="Equipment Service">Equipment Service</option>
                <option value="Marketing">Marketing</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Description</label>
              <Input
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                required
                placeholder="e.g. Monthly AC & Turf Sanitisation"
                className="mt-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Branch</label>
                <Select
                  value={expBranch}
                  onChange={(e) => setExpBranch(e.target.value)}
                  className="mt-1.5 w-full"
                >
                  <option value="All Branches">All Branches</option>
                  {MOCK_BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Amount (₹)</label>
                <Input
                  type="number"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  required
                  className="mt-1.5"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddExpenseOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Expense</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  // DISTINCT VIEW 4: REPORTS (P&L Statement, Revenue vs Expense Chart, Branch Comparison, Trainer Commissions & CSV Export)
  if (mode === "reports") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Reports, Profit & Loss & Analytics
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Analyze 6-month P&L trends, branch unit economics, and trainer commissions with CSV export.
            </p>
          </div>
          <Button onClick={handleDownloadCsv}>
            <Download className="h-4 w-4" />
            Export {reportTab.toUpperCase()} CSV
          </Button>
        </div>

        {/* Revenue vs Expense Chart */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                6-Month Revenue vs. Expense Trend (INR)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Consolidated club performance Jul – Dec 2026
              </p>
            </div>
            <Badge variant="lime">{profitMarginPct}% Net Margin</Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scopedRevenueSeries}>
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
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    backgroundColor: "#17201C",
                    borderColor: "#29352E",
                    borderRadius: "12px",
                    color: "#F8FAF7",
                  }}
                />
                <Bar dataKey="revenue" name="Revenue" fill="#B7F34A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#65A8FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Report Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["pnl", "Profit & Loss Statement"],
              ["branches", "Branch Comparison"],
              ["commissions", "Trainer Commissions"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setReportTab(id)}
              className={cn(
                "rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer",
                reportTab === id
                  ? "bg-[#B7F34A] text-[#0B0F0E]"
                  : "border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {reportTab === "pnl" && (
          <Card className="overflow-hidden">
            <div className="border-b border-[var(--border-color)] px-5 py-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                December 2026 Profit & Loss Summary (Illustrative)
              </h2>
              <Badge variant="success">Net Profit: {formatCurrency(netOperatingProfit)}</Badge>
            </div>
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-[var(--border-color)]">
                <tr>
                  <td className="px-5 py-3 text-[var(--text-secondary)]">Membership Subscriptions</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#39C977]">+{formatCurrency(Math.round(642000 * revenueRatio))}</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[var(--text-secondary)]">Personal Training Packages</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#39C977]">+{formatCurrency(Math.round(148000 * revenueRatio))}</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[var(--text-secondary)]">Studio Classes & Day Passes</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#39C977]">+{formatCurrency(Math.round(55000 * revenueRatio))}</td>
                </tr>
                <tr className="bg-[var(--bg-secondary)]/60">
                  <td className="px-5 py-3 font-bold">Total Gross Revenue</td>
                  <td className="px-5 py-3 text-right font-bold">{formatCurrency(monthlyIncome)}</td>
                </tr>
                <tr>
                  <td className="px-5 py-3 text-[var(--text-secondary)]">Total Operating Expenses ({scopedExpenses.length} items)</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#F06464]">-{formatCurrency(totalExpenses)}</td>
                </tr>
                <tr className="bg-[#B7F34A]/10">
                  <td className="px-5 py-3.5 font-extrabold text-[var(--text-main)]">Net Operating Profit</td>
                  <td className="px-5 py-3.5 text-right font-extrabold text-[#B7F34A]">
                    {formatCurrency(netOperatingProfit)} ({profitMarginPct}%)
                  </td>
                </tr>
              </tbody>
            </table>
          </Card>
        )}

        {reportTab === "branches" && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3">Branch</th>
                    <th className="px-5 py-3">Active Members</th>
                    <th className="px-5 py-3">Utilization</th>
                    <th className="px-5 py-3">Avg Rev / Member</th>
                    <th className="px-5 py-3 text-right">Monthly Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {scopedBranches.map((b) => (
                    <tr key={b.id}>
                      <td className="px-5 py-3 font-semibold">{b.name}</td>
                      <td className="px-5 py-3">{b.activeMembers}</td>
                      <td className="px-5 py-3">
                        {Math.round((b.currentOccupancy / b.capacity) * 100)}% ({b.currentOccupancy}/{b.capacity})
                      </td>
                      <td className="px-5 py-3">
                        {formatCurrency(Math.round(b.monthlyRevenue / b.activeMembers))}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-[#B7F34A]">
                        {formatCurrency(b.monthlyRevenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {reportTab === "commissions" && (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3">Trainer</th>
                    <th className="px-5 py-3">Branch</th>
                    <th className="px-5 py-3">Sessions</th>
                    <th className="px-5 py-3">Rate</th>
                    <th className="px-5 py-3 text-right">Est. Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {scopedTrainers.map((t) => (
                    <tr key={t.id}>
                      <td className="px-5 py-3 font-semibold">{t.name}</td>
                      <td className="px-5 py-3 text-[var(--text-secondary)]">{t.branchName}</td>
                      <td className="px-5 py-3">{t.sessionsThisMonth}</td>
                      <td className="px-5 py-3">{t.commissionRate}%</td>
                      <td className="px-5 py-3 text-right font-bold text-[#B7F34A]">
                        {formatCurrency(t.monthlyCommission)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    );
  }

  if (mode === "equipment") {
    const activeEquipmentBranch = isOverall ? eqBranchFilter : selectedBranch;
    const filteredEquipment = equipmentList.filter((eq) => {
      const branchOk = activeEquipmentBranch === "all" || eq.branchName === activeEquipmentBranch;
      const statusOk = eqStatusFilter === "all" || eq.status === eqStatusFilter;
      return branchOk && statusOk;
    });

    const scopedEquipmentAll = isOverall
      ? equipmentList
      : equipmentList.filter((eq) => eq.branchName === selectedBranch);
    const totalUnits = scopedEquipmentAll.reduce((sum, eq) => sum + eq.units, 0);
    const operationalCount = scopedEquipmentAll.filter((eq) => eq.status === "operational").length;
    const maintenanceCount = scopedEquipmentAll.filter((eq) => eq.status !== "operational").length;

    const handleAddEquipment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!eqName.trim() || !eqDesc.trim()) return;
      const created: EquipmentItem = {
        id: `eq-${Date.now()}`,
        name: eqName.trim(),
        zone: eqZone,
        branchName: eqBranch,
        description: eqDesc.trim(),
        imageUrl: eqImage,
        units: Math.max(1, Number(eqUnits) || 1),
        status: "operational",
        lastServiced: "2026-12-12",
        utilizationPct: 75,
      };
      setEquipmentList((prev) => [created, ...prev]);
      setEqName("");
      setEqDesc("");
      setAddEqOpen(false);
      showToast({
        title: "Equipment added (Demo)",
        description: `${created.name} added to ${created.branchName}.`,
        variant: "success",
      });
    };

    const toggleServiceStatus = (id: string) => {
      setEquipmentList((prev) =>
        prev.map((eq) => {
          if (eq.id !== id) return eq;
          const nextStatus: EquipmentItem["status"] =
            eq.status === "operational" ? "maintenance_due" : "operational";
          return {
            ...eq,
            status: nextStatus,
            lastServiced: nextStatus === "operational" ? "2026-12-12" : eq.lastServiced,
          };
        }),
      );
      showToast({ title: "Equipment service status updated (Demo)", variant: "info" });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">
              Equipment & Asset Maintenance
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Floor machines, strength rigs, cardio fleet specifications, and service status.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              aria-label="Filter equipment by branch"
              value={eqBranchFilter}
              onChange={(e) => setEqBranchFilter(e.target.value)}
            >
              <option value="all">All Branches</option>
              {MOCK_BRANCHES.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name}
                </option>
              ))}
            </Select>
            <Select
              aria-label="Filter equipment by status"
              value={eqStatusFilter}
              onChange={(e) => setEqStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="operational">Operational</option>
              <option value="maintenance_due">Maintenance Due</option>
              <option value="out_of_service">Out of Service</option>
            </Select>
            <Button onClick={() => setAddEqOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Equipment
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total Machine Units" value={String(totalUnits)} delta={`${equipmentList.length} equipment groups`} icon={Wrench} />
          <StatCard label="Operational Lines" value={String(operationalCount)} delta="Ready for floor use" icon={CheckCircle2} />
          <StatCard
            label="Maintenance Queue"
            value={String(maintenanceCount)}
            delta={maintenanceCount > 0 ? "Inspection needed" : "All clear"}
            deltaType={maintenanceCount > 0 ? "warning" : "positive"}
            icon={Wrench}
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredEquipment.map((eq) => (
            <Card key={eq.id} className="overflow-hidden flex flex-col justify-between group">
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--bg-secondary)]">
                  <Image
                    src={eq.imageUrl}
                    alt={eq.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0E]/90 via-[#0B0F0E]/20 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <Badge variant="lime">{eq.units} {eq.units === 1 ? "Unit" : "Units"}</Badge>
                  </div>
                  <div className="absolute top-3 right-3">
                    <Badge
                      variant={
                        eq.status === "operational"
                          ? "success"
                          : eq.status === "maintenance_due"
                          ? "warning"
                          : "error"
                      }
                    >
                      {eq.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="text-[11px] font-medium text-[#B7F34A]">
                      {eq.branchName} • {eq.zone}
                    </p>
                    <h2 className="text-base font-bold text-[#F8FAF7] leading-snug">
                      {eq.name}
                    </h2>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)] line-clamp-2">
                    {eq.description}
                  </p>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                      <span>Floor Utilization</span>
                      <span className="font-semibold text-[var(--text-main)]">{eq.utilizationPct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B7F34A]"
                        style={{ width: `${eq.utilizationPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border-color)] px-5 py-3 text-xs">
                <span className="text-[var(--text-secondary)]">
                  Serviced: <strong className="text-[var(--text-main)]">{eq.lastServiced}</strong>
                </span>
                <Button variant="outline" size="sm" onClick={() => toggleServiceStatus(eq.id)}>
                  {eq.status === "operational" ? "Flag Service" : "Mark Serviced"}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <Modal open={addEqOpen} onClose={() => setAddEqOpen(false)} title="Add Gym Equipment">
          <form onSubmit={handleAddEquipment} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Equipment Name</label>
              <Input
                value={eqName}
                onChange={(e) => setEqName(e.target.value)}
                required
                placeholder="e.g. Hammer Strength Chest Press"
                className="mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Short Description (1–2 lines)</label>
              <Input
                value={eqDesc}
                onChange={(e) => setEqDesc(e.target.value)}
                required
                placeholder="Converging iso-lateral arms for upper chest strength progression."
                className="mt-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Branch</label>
                <Select value={eqBranch} onChange={(e) => setEqBranch(e.target.value)} className="mt-1.5 w-full">
                  {MOCK_BRANCHES.map((b) => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Zone</label>
                <Input value={eqZone} onChange={(e) => setEqZone(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Units</label>
                <Input type="number" min={1} value={eqUnits} onChange={(e) => setEqUnits(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Equipment Photo Type</label>
                <Select value={eqImage} onChange={(e) => setEqImage(e.target.value)} className="mt-1.5 w-full">
                  <option value="/images/equipment/power-rack.jpg">Power Rack</option>
                  <option value="/images/equipment/curve-treadmill.jpg">Curve Treadmill</option>
                  <option value="/images/equipment/cable-crossover.jpg">Cable Crossover</option>
                  <option value="/images/equipment/dumbbell-kettlebell.jpg">Dumbbells & Kettlebells</option>
                  <option value="/images/equipment/rowing-machine.jpg">Rowing Machine</option>
                  <option value="/images/equipment/leg-press.jpg">Leg Press</option>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddEqOpen(false)}>Cancel</Button>
              <Button type="submit">Add Equipment</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === "automation") {
    return (
      <div className="space-y-5">
        <h1 className="text-2xl font-bold text-[var(--text-main)]">Automated Notifications & Rules</h1>
        <div className="space-y-3">
          {automations.map((au) => (
            <Card key={au.id} className="p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Bell className="h-5 w-5 text-[#B7F34A]" />
                <div>
                  <h2 className="text-sm font-bold text-[var(--text-main)]">{au.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Channel: {au.channel}</p>
                </div>
              </div>
              <Button
                size="sm"
                variant={au.active ? "primary" : "outline"}
                onClick={() => {
                  setAutomations((prev) =>
                    prev.map((item) => (item.id === au.id ? { ...item, active: !item.active } : item)),
                  );
                  showToast({ title: `${au.title} updated (Demo)`, variant: "info" });
                }}
              >
                {au.active ? "Active" : "Paused"}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "branches") {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                {isOverall ? "Multi-Branch Management (Overall)" : `${selectedBranch} — Branch Details`}
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? `${branches.length} Branches` : activeBranch?.city ?? "Branch View"}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {isOverall
                ? "Compare capacity, live occupancy, and monthly revenue across all club locations."
                : "Viewing single-branch operations. Switch back to Overall to compare all branches."}
            </p>
          </div>
          {!isOverall && (
            <Button variant="outline" size="sm" onClick={() => onSelectBranch("all")}>
              View All Branches (Overall)
            </Button>
          )}
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {scopedBranches.map((b) => (
            <Card key={b.id} className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <Building2 className="h-5 w-5 text-[#B7F34A]" />
                <Badge variant={b.gateStatus === "online" ? "success" : "info"}>
                  Gate: {b.gateStatus.replace("_", " ")}
                </Badge>
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">{b.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  {b.address}, {b.city}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[var(--bg-secondary)] p-3 text-xs">
                <div>
                  <p className="text-[var(--text-secondary)]">Occupancy</p>
                  <p className="text-sm font-bold">
                    {b.currentOccupancy} / {b.capacity}
                  </p>
                </div>
                <div>
                  <p className="text-[var(--text-secondary)]">Monthly Rev</p>
                  <p className="text-sm font-bold text-[#B7F34A]">
                    {formatCurrency(b.monthlyRevenue)}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-[var(--text-secondary)]">Lead: {b.manager}</p>
                {isOverall && (
                  <Button variant="outline" size="sm" onClick={() => onSelectBranch(b.name)}>
                    Inspect Branch
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <h1 className="text-2xl font-bold text-[var(--text-main)]">Club Settings</h1>
      <Card className="p-6 space-y-4">
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Gym Brand Name</label>
          <Input defaultValue="Vajra Fitness Club" className="mt-1.5" />
        </div>
        <div>
          <label className="text-xs font-medium text-[var(--text-secondary)]">Primary Currency</label>
          <Input defaultValue="INR (₹)" className="mt-1.5" />
        </div>
        <Button onClick={() => showToast({ title: "Club settings saved (Demo)", variant: "success" })}>
          Save Changes
        </Button>
      </Card>
    </div>
  );
}
