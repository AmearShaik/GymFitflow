"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CreditCard,
  FileText,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  Snowflake,
  Wallet,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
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
import { Member, MembershipPlan, PaymentTransaction } from "@/types/fitflow";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";

interface OwnerPlansPaymentsProps {
  mode: "memberships" | "plans" | "payments" | "invoices";
  selectedBranch: string;
  plans: MembershipPlan[];
  members: Member[];
  payments: PaymentTransaction[];
  onAddPlan: (plan: MembershipPlan) => void;
  onUpdateMemberStatus: (id: string, status: Member["status"]) => void;
  onMarkPaid: (paymentId: string) => void;
  onRefundPayment: (paymentId: string, reason: string) => void;
  onAddInvoice: (invoice: PaymentTransaction) => void;
}

export function OwnerPlansPayments({
  mode,
  selectedBranch,
  plans,
  members,
  payments,
  onAddPlan,
  onUpdateMemberStatus,
  onMarkPaid,
  onRefundPayment,
  onAddInvoice,
}: OwnerPlansPaymentsProps) {
  const { showToast } = useApp();
  const isOverall = selectedBranch === "all";
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [invoicePreview, setInvoicePreview] = useState<PaymentTransaction | null>(null);
  const [refundTarget, setRefundTarget] = useState<PaymentTransaction | null>(null);
  const [refundReason, setRefundReason] = useState("Member requested cancellation within window");
  const [createInvoiceOpen, setCreateInvoiceOpen] = useState(false);

  const [payStatusFilter, setPayStatusFilter] = useState("all");
  const [payMethodFilter, setPayMethodFilter] = useState("all");

  const [planName, setPlanName] = useState("");
  const [planCategory, setPlanCategory] = useState<MembershipPlan["category"]>("Strength & Cardio");
  const [planPrice, setPlanPrice] = useState("2499");
  const [planDays, setPlanDays] = useState("30");

  const [invMemberId, setInvMemberId] = useState(members[0]?.id ?? "mem-101");
  const [invDesc, setInvDesc] = useState("All-Access Elite — Monthly Renewal");
  const [invAmount, setInvAmount] = useState("3499");
  const [invMethod, setInvMethod] = useState<PaymentTransaction["method"]>("upi");
  const [invStatus, setInvStatus] = useState<PaymentTransaction["status"]>("pending");

  const paymentSummary = useMemo(() => {
    const collected = payments
      .filter((p) => p.status === "paid")
      .reduce((acc, p) => acc + p.amount, 0);
    const pending = payments
      .filter((p) => p.status === "pending")
      .reduce((acc, p) => acc + p.amount, 0);
    const refunded = payments
      .filter((p) => p.status === "refunded")
      .reduce((acc, p) => acc + p.amount, 0);
    const digitalCount = payments.filter(
      (p) => p.method === "upi" || p.method === "card",
    ).length;
    const digitalPct = payments.length
      ? Math.round((digitalCount / payments.length) * 100)
      : 0;

    const byMethod = [
      {
        method: "UPI",
        amount: payments
          .filter((p) => p.method === "upi" && p.status === "paid")
          .reduce((s, p) => s + p.amount, 0),
        fill: "#B7F34A",
      },
      {
        method: "Card",
        amount: payments
          .filter((p) => p.method === "card" && p.status === "paid")
          .reduce((s, p) => s + p.amount, 0),
        fill: "#65A8FF",
      },
      {
        method: "Bank",
        amount: payments
          .filter((p) => p.method === "bank_transfer" && p.status === "paid")
          .reduce((s, p) => s + p.amount, 0),
        fill: "#39C977",
      },
      {
        method: "Cash",
        amount: payments
          .filter((p) => p.method === "cash" && p.status === "paid")
          .reduce((s, p) => s + p.amount, 0),
        fill: "#F5B942",
      },
    ];

    return { collected, pending, refunded, digitalPct, byMethod };
  }, [payments]);

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) return;
    onAddPlan({
      id: `mp-${Date.now()}`,
      name: planName.trim(),
      category: planCategory,
      durationDays: Number(planDays) || 30,
      price: Number(planPrice) || 1999,
      activeSubscribers: 0,
      benefits: ["Full gym access", "Dynamic QR check-in", "Mobile progress tracking"],
    });
    setPlanName("");
    setCreatePlanOpen(false);
    showToast({ title: "Membership plan created (Demo)", variant: "success" });
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const member = members.find((m) => m.id === invMemberId) ?? members[0];
    if (!member) return;
    const newInv: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(8900 + Math.random() * 900)}`,
      memberId: member.id,
      memberName: member.name,
      description: invDesc.trim() || "Club Membership Fee",
      amount: Number(invAmount) || 1999,
      method: invMethod,
      status: invStatus,
      date: "2026-12-12",
      branchName: member.branchName,
    };
    onAddInvoice(newInv);
    setCreateInvoiceOpen(false);
    setInvoicePreview(newInv);
  };

  if (mode === "plans") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">Plans & Categories</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Create membership tiers, compare benefits, and monitor active subscribers.
            </p>
          </div>
          <Button onClick={() => setCreatePlanOpen(true)}>
            <Plus className="h-4 w-4" />
            Create Plan
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <Card key={p.id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="default">{p.category}</Badge>
                  {p.popular && <Badge variant="lime">Popular</Badge>}
                </div>
                <h2 className="mt-3 text-lg font-bold text-[var(--text-main)]">{p.name}</h2>
                <p className="mt-1 text-2xl font-extrabold text-[var(--text-main)]">
                  {formatCurrency(p.price)}
                  <span className="text-xs font-normal text-[var(--text-secondary)]">
                    {" "}
                    / {p.durationDays} days
                  </span>
                </p>
                <p className="mt-1 text-xs text-[var(--accent-text)] font-medium">
                  {p.activeSubscribers} active subscribers
                </p>
                <ul className="mt-4 space-y-2 border-t border-[var(--border-color)] pt-3">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <Check className="h-3.5 w-3.5 text-[#B7F34A] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-5 w-full"
                onClick={() =>
                  showToast({ title: `Editing ${p.name} (Demo)`, variant: "info" })
                }
              >
                Edit Plan
              </Button>
            </Card>
          ))}
        </div>

        <Modal open={createPlanOpen} onClose={() => setCreatePlanOpen(false)} title="Create Membership Plan">
          <form onSubmit={handleCreatePlan} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Plan Title</label>
              <Input value={planName} onChange={(e) => setPlanName(e.target.value)} required placeholder="e.g. Athlete Performance" className="mt-1.5" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Category</label>
              <Select value={planCategory} onChange={(e) => setPlanCategory(e.target.value as MembershipPlan["category"])} className="mt-1.5 w-full">
                <option value="Strength & Cardio">Strength & Cardio</option>
                <option value="All-Access VIP">All-Access VIP</option>
                <option value="Personal Training">Personal Training</option>
                <option value="Classes Only">Classes Only</option>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Price (₹)</label>
                <Input type="number" value={planPrice} onChange={(e) => setPlanPrice(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Duration (days)</label>
                <Input type="number" value={planDays} onChange={(e) => setPlanDays(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setCreatePlanOpen(false)}>Cancel</Button>
              <Button type="submit">Save Plan</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === "memberships") {
    return (
      <div className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-main)]">
              Memberships, Renewals & Expiry Tracking
            </h1>
            <Badge variant={isOverall ? "lime" : "info"}>
              {isOverall ? "Overall (All Branches)" : selectedBranch}
            </Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Renew expiring plans, upgrade tiers, or freeze/unfreeze subscriptions ({members.length} members in view).
          </p>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Current Plan</th>
                  <th className="px-5 py-3.5">Expiry Date</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {members.map((m) => (
                  <tr key={m.id}>
                    <td className="px-5 py-3.5 font-semibold">{m.name}</td>
                    <td className="px-5 py-3.5">{m.planName}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{m.expiryDate}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          m.status === "active"
                            ? "success"
                            : m.status === "expiring"
                            ? "warning"
                            : m.status === "frozen"
                            ? "info"
                            : "error"
                        }
                      >
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          onUpdateMemberStatus(m.id, "active");
                          showToast({ title: `Renewed ${m.name} (Simulated)`, variant: "success" });
                        }}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Renew
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const next = m.status === "frozen" ? "active" : "frozen";
                          onUpdateMemberStatus(m.id, next);
                          showToast({ title: `${m.name} marked ${next}`, variant: "info" });
                        }}
                      >
                        <Snowflake className="h-3.5 w-3.5" />
                        {m.status === "frozen" ? "Unfreeze" : "Freeze"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  }

  // DISTINCT VIEW 1: PAYMENTS (Transactions, Payment Method Chart, Collections & Refunds)
  if (mode === "payments") {
    const visibleTransactions = payments.filter((p) => {
      const statusOk = payStatusFilter === "all" || p.status === payStatusFilter;
      const methodOk = payMethodFilter === "all" || p.method === payMethodFilter;
      return statusOk && methodOk;
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Payments & Collections (Simulated)
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Track UPI, card, bank transfer, and cash settlements, record dues, and process demo refunds.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Select
              aria-label="Filter by payment method"
              value={payMethodFilter}
              onChange={(e) => setPayMethodFilter(e.target.value)}
            >
              <option value="all">All Methods</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
            </Select>
            <Select
              aria-label="Filter by payment status"
              value={payStatusFilter}
              onChange={(e) => setPayStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="refunded">Refunded</option>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Collected (Shown)"
            value={formatCurrency(paymentSummary.collected)}
            delta="Settled payments"
            icon={CreditCard}
          />
          <StatCard
            label="Pending Collections"
            value={formatCurrency(paymentSummary.pending)}
            delta={`${payments.filter((p) => p.status === "pending").length} awaiting payment`}
            deltaType="warning"
            icon={Wallet}
          />
          <StatCard
            label="Refunded (Demo)"
            value={formatCurrency(paymentSummary.refunded)}
            delta="Audit tracked"
            deltaType="neutral"
            icon={RotateCcw}
          />
          <StatCard
            label="UPI & Card Share"
            value={`${paymentSummary.digitalPct}%`}
            delta="Digital checkout mix"
            icon={Check}
          />
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--text-main)]">
                Collections by Payment Method
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Settled INR volume grouped by UPI, Card, Bank Transfer, and Cash
              </p>
            </div>
            <Badge variant="lime">INR (₹)</Badge>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paymentSummary.byMethod}>
                <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                <XAxis dataKey="method" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value))}
                  contentStyle={{
                    backgroundColor: "#17201C",
                    borderColor: "#29352E",
                    borderRadius: "12px",
                    color: "#F8FAF7",
                  }}
                />
                <Bar dataKey="amount" name="Collected" radius={[8, 8, 0, 0]}>
                  {paymentSummary.byMethod.map((entry) => (
                    <Cell key={entry.method} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Payment Ref</th>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {visibleTransactions.map((p) => (
                  <tr key={p.id} className="hover:bg-[var(--bg-elevated)]/30">
                    <td className="px-5 py-3.5 font-mono text-xs">
                      <p className="text-[var(--text-main)]">TXN-{p.id.replace("pay-", "")}</p>
                      <p className="text-[11px] text-[var(--text-secondary)]">{p.invoiceNumber}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--text-main)]">{p.memberName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{p.branchName}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="default">{p.method.replace("_", " ").toUpperCase()}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{p.date}</td>
                    <td className="px-5 py-3.5 font-bold">{formatCurrency(p.amount)}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          p.status === "paid"
                            ? "success"
                            : p.status === "refunded"
                            ? "info"
                            : "warning"
                        }
                      >
                        {p.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {p.status === "pending" && (
                        <Button size="sm" onClick={() => onMarkPaid(p.id)}>
                          <CreditCard className="h-3.5 w-3.5" />
                          Collect Payment
                        </Button>
                      )}
                      {p.status === "paid" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setRefundTarget(p)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Refund (Demo)
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal
          open={Boolean(refundTarget)}
          onClose={() => setRefundTarget(null)}
          title={`Process Refund — ${refundTarget?.invoiceNumber ?? ""}`}
          subtitle="Simulated refund operation (no live gateway transfer)"
        >
          {refundTarget && (
            <div className="space-y-4 text-sm">
              <div className="rounded-xl bg-[var(--bg-secondary)] p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{refundTarget.memberName}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{refundTarget.description}</p>
                </div>
                <span className="text-lg font-bold text-[#F06464]">
                  {formatCurrency(refundTarget.amount)}
                </span>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Refund Reason (Audit Log)
                </label>
                <Input
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRefundTarget(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    onRefundPayment(refundTarget.id, refundReason);
                    setRefundTarget(null);
                  }}
                >
                  Confirm Refund (Demo)
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    );
  }

  // DISTINCT VIEW 2: INVOICES (GST Breakdown, Issue New Invoice, Invoice Ledger & Tax Receipt Preview)
  const paidInvoicesCount = payments.filter((p) => p.status === "paid").length;
  const openInvoicesCount = payments.filter((p) => p.status === "pending").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-main)]">
              GST Tax Invoices & Billing Ledger
            </h1>
            <Badge variant={isOverall ? "lime" : "info"}>
              {isOverall ? "Overall (All Branches)" : selectedBranch}
            </Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Generate GST-ready member invoices, inspect CGST/SGST splits, and download receipts.
          </p>
        </div>
        <div className="flex gap-2">
          <Select
            aria-label="Filter invoices by status"
            value={payStatusFilter}
            onChange={(e) => setPayStatusFilter(e.target.value)}
          >
            <option value="all">All Invoices</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending Due</option>
            <option value="refunded">Credited / Refunded</option>
          </Select>
          <Button onClick={() => setCreateInvoiceOpen(true)}>
            <Plus className="h-4 w-4" />
            New Invoice
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Issued Invoices"
          value={String(payments.length)}
          delta="Current billing cycle"
          icon={FileText}
        />
        <StatCard
          label="Settled Tax Invoices"
          value={String(paidInvoicesCount)}
          delta="GST receipts available"
          icon={Check}
        />
        <StatCard
          label="Open / Unpaid Invoices"
          value={String(openInvoicesCount)}
          delta={formatCurrency(paymentSummary.pending)}
          deltaType={openInvoicesCount > 0 ? "warning" : "neutral"}
          icon={Wallet}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-3.5">Invoice #</th>
                <th className="px-5 py-3.5">Billed To</th>
                <th className="px-5 py-3.5">Line Item</th>
                <th className="px-5 py-3.5">Taxable Value</th>
                <th className="px-5 py-3.5">GST (18%)</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {payments
                .filter((p) => payStatusFilter === "all" || p.status === payStatusFilter)
                .map((p) => {
                  const baseValue = Math.round(p.amount / 1.18);
                  const gstValue = p.amount - baseValue;
                  return (
                    <tr key={p.id} className="hover:bg-[var(--bg-elevated)]/30">
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold">
                        {p.invoiceNumber}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[var(--text-main)]">{p.memberName}</p>
                        <p className="text-xs text-[var(--text-secondary)]">Issued {p.date}</p>
                      </td>
                      <td className="px-5 py-3.5 text-[var(--text-secondary)]">{p.description}</td>
                      <td className="px-5 py-3.5">{formatCurrency(baseValue)}</td>
                      <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                        {formatCurrency(gstValue)}
                      </td>
                      <td className="px-5 py-3.5 font-bold">{formatCurrency(p.amount)}</td>
                      <td className="px-5 py-3.5">
                        <Badge
                          variant={
                            p.status === "paid"
                              ? "success"
                              : p.status === "refunded"
                              ? "info"
                              : "warning"
                          }
                        >
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => setInvoicePreview(p)}>
                          <Printer className="h-3.5 w-3.5" />
                          View GST Bill
                        </Button>
                        {p.status === "pending" && (
                          <Button size="sm" onClick={() => onMarkPaid(p.id)}>
                            Mark Paid
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Create Invoice Modal */}
      <Modal
        open={createInvoiceOpen}
        onClose={() => setCreateInvoiceOpen(false)}
        title="Generate Member Tax Invoice"
        subtitle="Creates an illustrative GST-inclusive invoice in local state."
      >
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Member</label>
            <Select
              value={invMemberId}
              onChange={(e) => setInvMemberId(e.target.value)}
              className="mt-1.5 w-full"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.memberCode})
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Line Item Description</label>
            <Input
              value={invDesc}
              onChange={(e) => setInvDesc(e.target.value)}
              required
              className="mt-1.5"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Total (₹ incl. GST)</label>
              <Input
                type="number"
                value={invAmount}
                onChange={(e) => setInvAmount(e.target.value)}
                required
                className="mt-1.5"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Method</label>
              <Select
                value={invMethod}
                onChange={(e) => setInvMethod(e.target.value as PaymentTransaction["method"])}
                className="mt-1.5 w-full"
              >
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="cash">Cash</option>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Initial Status</label>
              <Select
                value={invStatus}
                onChange={(e) => setInvStatus(e.target.value as PaymentTransaction["status"])}
                className="mt-1.5 w-full"
              >
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateInvoiceOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Issue Invoice</Button>
          </div>
        </form>
      </Modal>

      {/* GST Invoice Preview Modal */}
      <Modal
        open={Boolean(invoicePreview)}
        onClose={() => setInvoicePreview(null)}
        title={`Tax Invoice — ${invoicePreview?.invoiceNumber ?? ""}`}
        subtitle="Simulated GST receipt preview (29AABCA1234F1Z5 — Demo)"
      >
        {invoicePreview && (() => {
          const taxable = Math.round(invoicePreview.amount / 1.18);
          const totalTax = invoicePreview.amount - taxable;
          const cgst = Math.floor(totalTax / 2);
          const sgst = totalTax - cgst;
          return (
            <div className="space-y-4 text-sm">
              <div className="flex justify-between border-b border-[var(--border-color)] pb-3">
                <div>
                  <p className="font-bold text-[var(--text-main)]">Vajra Fitness Pvt. Ltd.</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {invoicePreview.branchName} • GSTIN: 29AABCV4821M1Z5 (Demo)
                  </p>
                </div>
                <Badge
                  variant={
                    invoicePreview.status === "paid"
                      ? "success"
                      : invoicePreview.status === "refunded"
                      ? "info"
                      : "warning"
                  }
                >
                  {invoicePreview.status.toUpperCase()}
                </Badge>
              </div>
              <div className="flex justify-between text-xs">
                <div>
                  <p className="text-[var(--text-secondary)]">Billed To</p>
                  <p className="font-semibold text-sm text-[var(--text-main)]">
                    {invoicePreview.memberName}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[var(--text-secondary)]">Invoice Date</p>
                  <p className="font-medium text-[var(--text-main)]">{invoicePreview.date}</p>
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 space-y-2 text-xs">
                <div className="flex justify-between text-sm font-medium text-[var(--text-main)]">
                  <span>{invoicePreview.description}</span>
                  <span>{formatCurrency(taxable)}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>CGST (9%)</span>
                  <span>{formatCurrency(cgst)}</span>
                </div>
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>SGST (9%)</span>
                  <span>{formatCurrency(sgst)}</span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-color)] pt-2 text-base font-bold text-[#B7F34A]">
                  <span>Grand Total (INR)</span>
                  <span>{formatCurrency(invoicePreview.amount)}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setInvoicePreview(null)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    showToast({ title: "GST invoice print dialog simulated", variant: "info" });
                    setInvoicePreview(null);
                  }}
                >
                  Print / Download PDF (Demo)
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
