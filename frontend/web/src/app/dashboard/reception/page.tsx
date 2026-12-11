"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  CheckCircle2,
  CreditCard,
  FileText,
  LogIn,
  LogOut,
  QrCode,
  RefreshCw,
  Search,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { DashboardNavItem, DashboardShell } from "@/components/layout/dashboard-shell";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  StatCard,
} from "@/components/ui/primitives";
import {
  MOCK_ATTENDANCE,
  MOCK_MEMBERS,
  MOCK_MEMBERSHIP_PLANS,
  MOCK_PAYMENTS,
} from "@/mock-data/gym-data";
import { AttendanceRecord, Branch, Member, MembershipPlan, PaymentTransaction } from "@/types/fitflow";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";
import { ApiError, getAuthSession } from "@/lib/api-client";
import { gymApi } from "@/lib/fitflow-api";

const RECEPTION_NAV: DashboardNavItem[] = [
  { id: "desk", label: "Quick Desk", icon: Activity },
  { id: "attendance", label: "Today's Attendance", icon: Users },
  { id: "payments", label: "Pending & Invoices", icon: CreditCard },
  { id: "closing", label: "Daily Closing", icon: Wallet },
];

export default function ReceptionDashboardPage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState("desk");
  const [quickSearch, setQuickSearch] = useState("");
  const [qrCodeInput, setQrCodeInput] = useState("FF-1042");

  const [isLiveApi, setIsLiveApi] = useState(false);
  const [userName, setUserName] = useState("Neha Kulkarni");
  const [branchTitle, setBranchTitle] = useState("Indiranagar Flagship Desk");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>(MOCK_MEMBERSHIP_PLANS);
  const [members, setMembers] = useState<Member[]>(MOCK_MEMBERS);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [payments, setPayments] = useState<PaymentTransaction[]>(MOCK_PAYMENTS);

  const [regOpen, setRegOpen] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPlanId, setRegPlanId] = useState(MOCK_MEMBERSHIP_PLANS[1].id);

  const [invoiceModal, setInvoiceModal] = useState<PaymentTransaction | null>(null);
  const [closingDone, setClosingDone] = useState(false);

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
        if (activeTenant?.branchName) setBranchTitle(activeTenant.branchName);
        setBranches(liveBranches);
        if (livePlans.length > 0) {
          setPlans(livePlans);
          setRegPlanId(livePlans[0].id);
        }
        setMembers(liveMembers);
        setAttendance(liveAttendance);
        setPayments(liveInvoices);
        setIsLiveApi(true);
      } catch {
        // Fallback to demo data
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const currentlyInside = isLiveApi
    ? branches.reduce((sum, b) => sum + b.currentOccupancy, 0)
    : attendance.filter((a) => a.status === "checked_in").length + 81;
  const pendingPayments = payments.filter((p) => p.status === "pending");

  const searchResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return members.slice(0, 5);
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
    );
  }, [members, quickSearch]);

  const handleCheckInMember = async (
    member: Member,
    method: AttendanceRecord["entryMethod"],
  ) => {
    if (isLiveApi) {
      try {
        const created = await gymApi.checkIn({
          memberId: member.id,
          entryMethod: method === "QR Scan (Simulated)" ? "QR_SCAN" : "RECEPTION_DESK",
        });
        setAttendance((prev) => [created, ...prev]);
        showToast({
          title: `Checked in: ${created.memberName}`,
          description: `${created.branchName} • Verified via API`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "Check-in rejected",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setAttendance((prev) => [
      {
        id: `att-${Date.now()}`,
        memberId: member.id,
        memberName: member.name,
        memberCode: member.memberCode,
        branchName: member.branchName,
        planName: member.planName,
        checkInTime: now,
        checkOutTime: null,
        entryMethod: method,
        status: "checked_in",
      },
      ...prev,
    ]);
    showToast({
      title: `Checked in: ${member.name}`,
      description: `${method} • ${member.planName}`,
      variant: "success",
    });
  };

  const handleQrScan = async () => {
    const raw = qrCodeInput.trim();
    const passMatch = raw.match(/PASS:(FF-\d+)/i);
    const extractedCode = passMatch ? passMatch[1] : raw;

    if (isLiveApi) {
      try {
        const created = await gymApi.checkIn({
          memberCode: extractedCode,
          entryMethod: "QR_SCAN",
        });
        setAttendance((prev) => [created, ...prev]);
        showToast({
          title: `QR Checked in: ${created.memberName}`,
          description: `${created.branchName} • Verified via API`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "QR verification failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    const found = members.find(
      (m) => m.memberCode.toLowerCase() === extractedCode.toLowerCase()
    );
    if (!found) {
      showToast({
        title: "Code not found in demo list",
        description: "Try FF-1042, FF-1048, or FF-1055.",
        variant: "warning",
      });
      return;
    }
    await handleCheckInMember(found, "QR Scan (Simulated)");
  };

  const handleCheckOut = async (attId: string) => {
    if (isLiveApi) {
      try {
        const updated = await gymApi.checkOut(attId);
        setAttendance((prev) => prev.map((a) => (a.id === attId ? updated : a)));
        showToast({ title: "Member checked out via API", variant: "info" });
      } catch (err) {
        showToast({
          title: "Check-out failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setAttendance((prev) =>
      prev.map((a) => (a.id === attId ? { ...a, status: "checked_out", checkOutTime: now } : a))
    );
    showToast({ title: "Member checked out (Demo)", variant: "info" });
  };

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) return;
    const plan = plans.find((p) => p.id === regPlanId) ?? plans[0];

    if (isLiveApi && branches[0]) {
      try {
        const createdMember = await gymApi.createMember({
          fullName: regName.trim(),
          email: regEmail.trim() || `walkin.${Date.now()}@example.com`,
          phone: "+919845010155",
          homeBranchId: branches[0].id,
          planId: plan?.id,
        });
        const [refreshedInvoices, checkedIn] = await Promise.all([
          gymApi.listInvoices(),
          gymApi.checkIn({ memberId: createdMember.id, entryMethod: "RECEPTION_DESK" }),
        ]);
        setMembers((prev) => [createdMember, ...prev]);
        setPayments(refreshedInvoices);
        setAttendance((prev) => [checkedIn, ...prev]);
        const latestInvoice = refreshedInvoices.find((inv) => inv.memberId === createdMember.id);
        if (latestInvoice) setInvoiceModal(latestInvoice);
        setRegName("");
        setRegEmail("");
        setRegOpen(false);
        showToast({
          title: `Registered & checked in: ${createdMember.name}`,
          description: `Code ${createdMember.memberCode} saved via API.`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "Walk-in registration failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    const newMember: Member = {
      id: `mem-${Date.now()}`,
      memberCode: `FF-${Math.floor(1200 + Math.random() * 700)}`,
      name: regName.trim(),
      email: regEmail.trim() || "walkin@vajrafitness.in",
      phone: "+91 98450 10155",
      branchId: "br-downtown",
      branchName: "Indiranagar Flagship",
      planId: plan.id,
      planName: plan.name,
      status: "active",
      joinDate: "2026-12-11",
      expiryDate: "2027-01-11",
      lastCheckIn: "Just now",
      attendanceStreak: 1,
      totalVisits: 1,
      trainerName: "Unassigned",
      goal: "General Fitness",
      weightKg: 74,
      bodyFatPct: 18,
      pendingBalance: 0,
      avatarColor: "#B7F34A",
    };
    const newPayment: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(8900 + Math.random() * 90)}`,
      memberId: newMember.id,
      memberName: newMember.name,
      description: `${plan.name} — Walk-in Registration (Demo)`,
      amount: plan.price,
      method: "card",
      status: "paid",
      date: "2026-12-11",
      branchName: "Indiranagar Flagship",
    };
    setMembers((prev) => [newMember, ...prev]);
    setPayments((prev) => [newPayment, ...prev]);
    await handleCheckInMember(newMember, "Reception Desk");
    setRegName("");
    setRegEmail("");
    setRegOpen(false);
    setInvoiceModal(newPayment);
  };

  const handleCollectPayment = async (paymentId: string) => {
    const target = payments.find((p) => p.id === paymentId);
    if (isLiveApi && target) {
      try {
        await gymApi.recordInvoicePayment(paymentId, target.amount);
        setPayments((prev) =>
          prev.map((p) => (p.id === paymentId ? { ...p, status: "paid" } : p)),
        );
        setMembers((prev) =>
          prev.map((m) =>
            m.id === target.memberId ? { ...m, status: "active", pendingBalance: 0 } : m,
          ),
        );
        setInvoiceModal({ ...target, status: "paid" });
        showToast({
          title: "Payment recorded via API",
          description: `Invoice ${target.invoiceNumber} settled.`,
          variant: "success",
        });
      } catch (err) {
        showToast({
          title: "Payment collection failed",
          description: err instanceof ApiError ? err.message : "Backend request failed",
          variant: "warning",
        });
      }
      return;
    }

    setPayments((prev) =>
      prev.map((p) => (p.id === paymentId ? { ...p, status: "paid" } : p))
    );
    if (target) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === target.memberId ? { ...m, status: "active", pendingBalance: 0 } : m
        )
      );
      setInvoiceModal({ ...target, status: "paid" });
    }
    showToast({
      title: "Simulated payment collected",
      description: "Receipt preview ready (no live charge processed).",
      variant: "success",
    });
  };

  const handleRenewMember = (member: Member) => {
    const invoice: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(9000 + Math.random() * 99)}`,
      memberId: member.id,
      memberName: member.name,
      description: `${member.planName} — Desk Renewal (Simulated)`,
      amount: 3499,
      method: "card",
      status: "paid",
      date: "2026-12-11",
      branchName: member.branchName,
    };
    setMembers((prev) =>
      prev.map((m) =>
        m.id === member.id ? { ...m, status: "active", pendingBalance: 0 } : m
      )
    );
    setPayments((prev) => [invoice, ...prev]);
    setInvoiceModal(invoice);
    showToast({ title: `Membership renewed for ${member.name} (Demo)`, variant: "success" });
  };

  return (
    <DashboardShell
      roleLabel="Reception Front Desk"
      userName={userName}
      userTitle={branchTitle}
      navItems={RECEPTION_NAV}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={quickSearch}
      onSearchChange={setQuickSearch}
      headerRight={
        <div className="flex items-center gap-2">
          <Badge variant={isLiveApi ? "success" : "lime"}>
            {isLiveApi ? "Live API" : "Demo Data"}
          </Badge>
          <Button size="md" onClick={() => setRegOpen(true)}>
            <UserPlus className="h-4 w-4" />
            New Member
          </Button>
        </div>
      }
    >
      {/* QUICK DESK */}
      {activeTab === "desk" && (
        <div className="space-y-6">
          {/* Top KPI strip */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Current Occupancy" value={`${currentlyInside} / 180`} delta="47% capacity" icon={Users} />
            <StatCard label="Today's Check-Ins" value={String(attendance.length + 148)} delta="Live desk log" icon={LogIn} />
            <StatCard
              label="Pending Payments"
              value={String(pendingPayments.length)}
              delta={formatCurrency(pendingPayments.reduce((s, p) => s + p.amount, 0))}
              deltaType="warning"
              icon={CreditCard}
            />
            <StatCard
              label="Daily Cash Drawer"
              value="₹28,500"
              delta={closingDone ? "Closed (Demo)" : "Open shift"}
              icon={Wallet}
            />
          </div>

          {/* Large Action Bar: Quick Search + QR Scanner */}
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold text-[var(--text-main)]">
                  Quick Member Search & Desk Actions
                </h1>
                <Badge variant="lime">Fast Mode</Badge>
              </div>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--text-secondary)]" />
                <Input
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Type member name, code (FF-1042), or phone..."
                  className="h-12 pl-11 text-base"
                />
              </div>

              <div className="space-y-2.5">
                {searchResults.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-base font-bold text-[var(--text-main)]">{m.name}</p>
                        <Badge
                          variant={
                            m.status === "active"
                              ? "success"
                              : m.status === "expiring"
                              ? "warning"
                              : "error"
                          }
                        >
                          {m.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {m.memberCode} • {m.planName} • Expires {m.expiryDate}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button size="md" onClick={() => handleCheckInMember(m, "Reception Desk")}>
                        <LogIn className="h-4 w-4" />
                        Check In
                      </Button>
                      <Button variant="outline" size="md" onClick={() => handleRenewMember(m)}>
                        <RefreshCw className="h-4 w-4" />
                        Renew
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* QR Scanner Mockup + Pending Dues */}
            <div className="lg:col-span-5 space-y-5">
              <Card className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F34A] text-[#0B0F0E]">
                    <QrCode className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-main)]">QR Scanner Mockup</h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Simulated pass verification (no hardware attached)
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    value={qrCodeInput}
                    onChange={(e) => setQrCodeInput(e.target.value)}
                    className="h-12 text-base font-mono"
                    placeholder="FF-1042"
                  />
                  <Button size="lg" onClick={handleQrScan}>
                    Verify QR
                  </Button>
                </div>
              </Card>

              <Card className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[var(--text-main)]">
                    Pending Dues Queue
                  </h2>
                  <Badge variant="warning">{pendingPayments.length} Due</Badge>
                </div>
                {pendingPayments.length === 0 ? (
                  <p className="text-sm text-[var(--text-secondary)] py-4">
                    All pending desk dues are cleared.
                  </p>
                ) : (
                  pendingPayments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold">{p.memberName}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{p.description}</p>
                      </div>
                      <Button size="sm" onClick={() => handleCollectPayment(p.id)}>
                        Collect {formatCurrency(p.amount)}
                      </Button>
                    </div>
                  ))
                )}
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* TODAY'S ATTENDANCE */}
      {activeTab === "attendance" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Today&apos;s Attendance Log</h1>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Member</th>
                    <th className="px-5 py-3.5">Method</th>
                    <th className="px-5 py-3.5">Check-In</th>
                    <th className="px-5 py-3.5">Check-Out</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {attendance.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3.5 font-semibold">
                        {a.memberName}{" "}
                        <span className="text-xs font-normal text-[var(--text-secondary)]">
                          ({a.memberCode})
                        </span>
                      </td>
                      <td className="px-5 py-3.5"><Badge>{a.entryMethod}</Badge></td>
                      <td className="px-5 py-3.5">{a.checkInTime}</td>
                      <td className="px-5 py-3.5">{a.checkOutTime ?? "Inside"}</td>
                      <td className="px-5 py-3.5 text-right">
                        {a.status === "checked_in" ? (
                          <Button variant="outline" size="md" onClick={() => handleCheckOut(a.id)}>
                            <LogOut className="h-4 w-4" />
                            Check Out
                          </Button>
                        ) : (
                          <Badge variant="success">Checked Out</Badge>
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

      {/* PENDING & INVOICES */}
      {activeTab === "payments" && (
        <div className="space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">
            Payment Collection & Invoice Previews (Demo)
          </h1>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th className="px-5 py-3.5">Invoice</th>
                    <th className="px-5 py-3.5">Member</th>
                    <th className="px-5 py-3.5">Amount</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3.5 font-mono text-xs">{p.invoiceNumber}</td>
                      <td className="px-5 py-3.5 font-semibold">{p.memberName}</td>
                      <td className="px-5 py-3.5 font-bold">{formatCurrency(p.amount)}</td>
                      <td className="px-5 py-3.5">
                        <Badge variant={p.status === "paid" ? "success" : "warning"}>{p.status}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => setInvoiceModal(p)}>
                          <FileText className="h-3.5 w-3.5" />
                          Invoice
                        </Button>
                        {p.status === "pending" && (
                          <Button size="sm" onClick={() => handleCollectPayment(p.id)}>
                            Collect (Demo)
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

      {/* DAILY CLOSING */}
      {activeTab === "closing" && (
        <div className="max-w-2xl space-y-5">
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Daily Shift Cash Closing</h1>
          <Card className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">UPI / Card (Demo)</p>
                <p className="text-xl font-bold mt-1">₹22,000.00</p>
              </div>
              <div className="rounded-xl bg-[var(--bg-secondary)] p-4">
                <p className="text-xs text-[var(--text-secondary)]">Cash Drawer</p>
                <p className="text-xl font-bold mt-1 text-[#B7F34A]">₹6,500.00</p>
              </div>
            </div>
            <Button
              size="lg"
              disabled={closingDone}
              onClick={() => {
                setClosingDone(true);
                showToast({
                  title: "Daily closing submitted (Simulated)",
                  description: "Shift summary archived in local demo state.",
                  variant: "success",
                });
              }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {closingDone ? "Shift Closed (Demo)" : "Confirm & Close Shift (Demo)"}
            </Button>
          </Card>
        </div>
      )}

      {/* Quick Registration Modal */}
      <Modal
        open={regOpen}
        onClose={() => setRegOpen(false)}
        title="Walk-In Member Registration"
        subtitle="Creates member, generates simulated invoice, and checks member in."
      >
        <form onSubmit={handleQuickRegister} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
            <Input value={regName} onChange={(e) => setRegName(e.target.value)} required placeholder="e.g. Morgan Ellis" className="mt-1.5" />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Email</label>
            <Input value={regEmail} onChange={(e) => setRegEmail(e.target.value)} type="email" placeholder="morgan@example.com" className="mt-1.5" />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Membership Plan</label>
            <Select value={regPlanId} onChange={(e) => setRegPlanId(e.target.value)} className="mt-1.5 w-full">
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatCurrency(p.price)})
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setRegOpen(false)}>Cancel</Button>
            <Button type="submit">Register & Check In</Button>
          </div>
        </form>
      </Modal>

      {/* Invoice Preview Modal */}
      <Modal
        open={Boolean(invoiceModal)}
        onClose={() => setInvoiceModal(null)}
        title={`Invoice Preview — ${invoiceModal?.invoiceNumber ?? ""}`}
        subtitle="Simulated receipt preview"
      >
        {invoiceModal && (
          <div className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Member</span>
              <span className="font-semibold">{invoiceModal.memberName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Item</span>
              <span>{invoiceModal.description}</span>
            </div>
            <div className="flex justify-between border-t border-[var(--border-color)] pt-3 text-base font-bold">
              <span>Total</span>
              <span className="text-[#B7F34A]">{formatCurrency(invoiceModal.amount)}</span>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setInvoiceModal(null)}>Close</Button>
              <Button
                onClick={() => {
                  showToast({ title: "Receipt printed (Demo)", variant: "info" });
                  setInvoiceModal(null);
                }}
              >
                Print Receipt (Demo)
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardShell>
  );
}

