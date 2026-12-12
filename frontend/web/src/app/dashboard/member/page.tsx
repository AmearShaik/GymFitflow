"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Apple,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Droplets,
  Dumbbell,
  FileText,
  Flame,
  Home,
  IndianRupee,
  Pause,
  Play,
  Plus,
  QrCode,
  RefreshCw,
  RotateCcw,
  ScanLine,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Timer,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardNavItem, DashboardShell } from "@/components/layout/dashboard-shell";
import { DynamicQrCode } from "@/components/shared/dynamic-qr-code";
import { useApp } from "@/components/providers/theme-provider";
import { Badge, Button, Card, Input, Modal, Select, StatCard } from "@/components/ui/primitives";
import {
  MOCK_ATTENDANCE,
  MOCK_BRANCHES,
  MOCK_CLASSES,
  MOCK_DIET_PLANS,
  MOCK_MEMBERS,
  MOCK_MEMBERSHIP_PLANS,
  MOCK_PAYMENTS,
  MOCK_PT_SESSIONS,
  MOCK_WORKOUT_PLANS,
} from "@/mock-data/gym-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { PaymentTransaction } from "@/types/fitflow";

const INITIAL_WEIGHT_SERIES = [
  { week: "Wk 1", weightKg: 81.2, bodyFatPct: 16.4 },
  { week: "Wk 2", weightKg: 80.5, bodyFatPct: 15.9 },
  { week: "Wk 3", weightKg: 79.8, bodyFatPct: 15.3 },
  { week: "Wk 4", weightKg: 79.1, bodyFatPct: 14.8 },
  { week: "Wk 5", weightKg: 78.7, bodyFatPct: 14.5 },
  { week: "Wk 6", weightKg: 78.4, bodyFatPct: 14.2 },
];

const INITIAL_TODAY_EXERCISES = [
  { id: "te-1", name: "Barbell Back Squat", target: "4 sets × 6–8 reps @ 95 kg", done: true },
  { id: "te-2", name: "Incline Dumbbell Press", target: "3 sets × 10 reps @ 28 kg", done: true },
  { id: "te-3", name: "Weighted Pull-Ups", target: "4 sets × 8 reps", done: false },
  { id: "te-4", name: "Hanging Leg Raises", target: "3 sets × 15 reps", done: false },
];

function FieldLabel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

export default function MemberDashboardPage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState(MOCK_MEMBERS[0].id);

  const member = useMemo(
    () => MOCK_MEMBERS.find((m) => m.id === selectedMemberId) ?? MOCK_MEMBERS[0],
    [selectedMemberId]
  );

  const [qrNonce, setQrNonce] = useState("FF-QR-894120");
  const [qrCountdown, setQrCountdown] = useState(45);
  const [usedTokens, setUsedTokens] = useState<string[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState(MOCK_ATTENDANCE);
  const [todayExercises, setTodayExercises] = useState(INITIAL_TODAY_EXERCISES);

  const [restSeconds, setRestSeconds] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  const [waterMl, setWaterMl] = useState(2250);
  const waterGoalMl = 3500;
  const [loggedMeals, setLoggedMeals] = useState(MOCK_DIET_PLANS[0].meals);
  const [mealModalOpen, setMealModalOpen] = useState(false);
  const [customMealName, setCustomMealName] = useState("");
  const [customMealSummary, setCustomMealSummary] = useState("");
  const [customMealCals, setCustomMealCals] = useState("350");

  const [weightHistory, setWeightHistory] = useState(INITIAL_WEIGHT_SERIES);
  const [newWeightKg, setNewWeightKg] = useState("78.1");
  const [bookedClassIds, setBookedClassIds] = useState<string[]>(["cls-1"]);
  const [invoicePreview, setInvoicePreview] = useState<PaymentTransaction | null>(null);

  // In-app payment gateway & automatic reminder state
  const [paymentsList, setPaymentsList] = useState<PaymentTransaction[]>(MOCK_PAYMENTS);
  const [paidPendingByMember, setPaidPendingByMember] = useState<Record<string, boolean>>({});
  const [extendedExpiryByMember, setExtendedExpiryByMember] = useState<Record<string, string>>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlanId, setCheckoutPlanId] = useState<string>(MOCK_MEMBERSHIP_PLANS[1].id);
  const [gatewayChannel, setGatewayChannel] = useState<"upi_id" | "upi_qr" | "card" | "netbanking">("upi_id");
  const [upiHandle, setUpiHandle] = useState("aarav@okhdfcbank");
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [processingGateway, setProcessingGateway] = useState(false);

  const [reminderSchedule, setReminderSchedule] = useState([
    { daysBefore: 7, title: "1 Week Before Due (-7d)", channel: "WhatsApp + SMS", enabled: true },
    { daysBefore: 3, title: "3 Days Before Due (-3d)", channel: "WhatsApp + SMS", enabled: true },
    { daysBefore: 2, title: "2 Days Before Due (-2d)", channel: "WhatsApp + SMS", enabled: true },
    { daysBefore: 1, title: "1 Day Before Due (-1d)", channel: "WhatsApp + SMS + Push", enabled: true },
  ]);
  const [lastDispatchedAlert, setLastDispatchedAlert] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          setQrNonce(`FF-QR-${Math.floor(100000 + Math.random() * 899999)}`);
          return 45;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setRestSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          showToast({ title: "Rest Complete", description: "Time for your next set!", variant: "info" });
          return 90;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, showToast]);

  const completedExercises = todayExercises.filter((e) => e.done).length;
  const totalCaloriesToday = loggedMeals.reduce((sum, m) => sum + m.calories, 0);
  const homeBranch = MOCK_BRANCHES.find((b) => b.name === member.branchName) ?? MOCK_BRANCHES[0];

  const memberClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_CLASSES.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.trainerName.toLowerCase().includes(q) ||
        c.branchName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const effectivePendingBalance = paidPendingByMember[member.id] ? 0 : member.pendingBalance;
  const effectiveExpiryDate = extendedExpiryByMember[member.id] ?? member.expiryDate;

  const memberPayments = useMemo(
    () => paymentsList.filter((p) => p.memberName === member.name || p.memberId === member.id || p.memberId === "mem-101"),
    [paymentsList, member.name, member.id]
  );

  const selectedCheckoutPlan =
    MOCK_MEMBERSHIP_PLANS.find((pl) => pl.id === checkoutPlanId) ?? MOCK_MEMBERSHIP_PLANS[1];
  const payableAmount =
    effectivePendingBalance > 0 ? effectivePendingBalance : selectedCheckoutPlan.price;
  const upiIntentUri = `upi://pay?pa=vajrafitness@icici&pn=Vajra%20Fitness%20Club&am=${payableAmount}&cu=INR&tn=${member.memberCode}`;

  const navItems: DashboardNavItem[] = [
    { id: "home", label: "Member Home", icon: Home },
    { id: "qr", label: "Digital Card & QR", icon: QrCode },
    { id: "workouts", label: "My Workouts", icon: Dumbbell },
    { id: "diet", label: "Diet & Water", icon: Apple },
    { id: "progress", label: "Progress & Weight", icon: TrendingUp },
    { id: "classes", label: "Classes & PT", icon: CalendarDays, badge: String(bookedClassIds.length) },
    {
      id: "billing",
      label: "Pay & Invoices (INR)",
      icon: CreditCard,
      badge: effectivePendingBalance > 0 ? "Due" : undefined,
    },
    { id: "settings", label: "Preferences", icon: Settings },
  ];

  const refreshQrPass = () => {
    setQrNonce(`FF-QR-${Math.floor(100000 + Math.random() * 899999)}`);
    setQrCountdown(45);
    showToast({
      title: "Dynamic QR Refreshed",
      description: `Issued fresh pass token for ${member.memberCode} (Demo).`,
      variant: "info",
    });
  };

  const qrPayload = `FITFLOW|PASS:${member.memberCode}|BRANCH:${member.branchId}|TOKEN:${qrNonce}`;
  const isCurrentTokenUsed = usedTokens.includes(qrNonce);

  const handleSimulateQrCheckIn = () => {
    if (isCurrentTokenUsed) {
      showToast({
        title: "Replay Blocked (Anti-Replay Guard)",
        description: `Token ${qrNonce} was already scanned. Click Refresh QR Token for a new code.`,
        variant: "warning",
      });
      return;
    }

    const nowTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setUsedTokens((prev) => [...prev, qrNonce]);
    setAttendanceHistory((prev) => [
      {
        id: `att-${Date.now()}`,
        memberId: member.id,
        memberName: member.name,
        memberCode: member.memberCode,
        branchName: member.branchName,
        planName: member.planName,
        checkInTime: `${nowTime} IST`,
        checkOutTime: null,
        entryMethod: "QR Scan (Simulated)",
        status: "checked_in",
      },
      ...prev,
    ]);
    showToast({
      title: `Gate Check-In Verified: ${member.name}`,
      description: `Accepted token ${qrNonce} at ${member.branchName} (Demo Simulation).`,
      variant: "success",
    });
  };

  const handleCopyQrPayload = async () => {
    try {
      await navigator.clipboard.writeText(qrPayload);
      showToast({
        title: "QR Payload Copied",
        description: `Copied ${qrPayload} — paste it into Reception QR Scanner to test.`,
        variant: "info",
      });
    } catch {
      showToast({
        title: "QR Token String",
        description: qrPayload,
        variant: "info",
      });
    }
  };

  const toggleExercise = (id: string) => {
    setTodayExercises((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const toggleBookClass = (classId: string, title: string) => {
    setBookedClassIds((prev) => {
      const exists = prev.includes(classId);
      showToast({
        title: exists ? "Booking Cancelled" : "Class Spot Reserved",
        description: exists ? `Cancelled ${title} (Demo).` : `Seat confirmed for ${title} (Demo).`,
        variant: exists ? "warning" : "success",
      });
      return exists ? prev.filter((id) => id !== classId) : [...prev, classId];
    });
  };

  const handleLogMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMealName.trim()) return;
    setLoggedMeals((prev) => [
      ...prev,
      {
        name: customMealName.trim(),
        summary: customMealSummary.trim() || "Logged meal entry (Estimated)",
        calories: Number(customMealCals) || 350,
      },
    ]);
    setCustomMealName("");
    setCustomMealSummary("");
    setMealModalOpen(false);
    showToast({ title: "Meal Logged", description: "Daily calorie tally updated locally.", variant: "success" });
  };

  const handleSimulatedGatewayCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessingGateway(true);

    const methodMap: Record<typeof gatewayChannel, PaymentTransaction["method"]> = {
      upi_id: "upi",
      upi_qr: "upi",
      card: "card",
      netbanking: "bank_transfer",
    };

    const newInvoice: PaymentTransaction = {
      id: `pay-${Date.now()}`,
      invoiceNumber: `INV-2026-${Math.floor(8900 + Math.random() * 900)}`,
      memberId: member.id,
      memberName: member.name,
      description:
        effectivePendingBalance > 0
          ? `${member.planName} — Pending Balance Cleared (Sandbox)`
          : `${selectedCheckoutPlan.name} — In-App Renewal (Sandbox)`,
      amount: payableAmount,
      method: methodMap[gatewayChannel],
      status: "paid",
      date: new Date().toISOString().slice(0, 10),
      branchName: member.branchName,
    };

    window.setTimeout(() => {
      setProcessingGateway(false);
      setPaymentsList((prev) => [newInvoice, ...prev]);
      setPaidPendingByMember((prev) => ({ ...prev, [member.id]: true }));
      const nextExp = new Date(effectiveExpiryDate);
      if (!Number.isNaN(nextExp.getTime())) {
        nextExp.setDate(nextExp.getDate() + 30);
        setExtendedExpiryByMember((prev) => ({
          ...prev,
          [member.id]: nextExp.toISOString().slice(0, 10),
        }));
      }
      setCheckoutOpen(false);
      setInvoicePreview(newInvoice);
      setLastDispatchedAlert(
        `[Payment Confirmation -> ${member.phone}] Paid ${formatCurrency(
          payableAmount
        )} via ${gatewayChannel.toUpperCase()} (${newInvoice.invoiceNumber}).`
      );
      showToast({
        title: `Sandbox Payment Recorded: ${formatCurrency(payableAmount)}`,
        description: `GST invoice ${newInvoice.invoiceNumber} generated & confirmation queued for ${member.phone}.`,
        variant: "success",
      });
    }, 450);
  };

  const handleTriggerSimulatedReminder = (daysBefore: number) => {
    const previewMsg = `[${daysBefore}d Alert -> ${member.phone}] Namaste ${member.name}, your ${member.planName} payment of ${formatCurrency(
      payableAmount
    )} is due in ${daysBefore} day(s) (before ${formatDate(effectiveExpiryDate)}). Pay directly via FitFlow App UPI/Card.`;
    setLastDispatchedAlert(previewMsg);
    showToast({
      title: `Simulated ${daysBefore}-Day Alert Dispatched`,
      description: `Preview WhatsApp/SMS alert queued for registered mobile ${member.phone} (Dev Mode).`,
      variant: "info",
    });
  };

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const kg = Number(newWeightKg);
    if (Number.isNaN(kg) || kg <= 20) return;
    setWeightHistory((prev) => [
      ...prev,
      {
        week: `Wk ${prev.length + 1}`,
        weightKg: kg,
        bodyFatPct: Number(Math.max(8, prev[prev.length - 1].bodyFatPct - 0.2).toFixed(1)),
      },
    ]);
    showToast({
      title: "Check-In Recorded",
      description: `Logged ${kg.toFixed(1)} kg to your fitness graph.`,
      variant: "success",
    });
  };

  return (
    <DashboardShell
      roleLabel="Member Portal"
      userName={member.name}
      userTitle={`${member.planName} • ${member.branchName}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      headerRight={
        <div className="flex items-center gap-2">
          <div className="hidden sm:block w-44">
            <Select
              value={selectedMemberId}
              onChange={(e) => {
                setSelectedMemberId(e.target.value);
                setQrNonce(`FF-QR-${Math.floor(100000 + Math.random() * 899999)}`);
                setQrCountdown(45);
              }}
              aria-label="Preview member profile"
              className="h-9 text-xs"
            >
              {MOCK_MEMBERS.slice(0, 4).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.memberCode})
                </option>
              ))}
            </Select>
          </div>
          <Button size="sm" onClick={() => setActiveTab("qr")}>
            <QrCode className="h-3.5 w-3.5" /> Show Entry QR
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {activeTab === "home" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[var(--text-main)]">
                  Good morning, {member.name.split(" ")[0]}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Track your workouts, hydration, club occupancy, and class bookings in one workspace.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={member.status === "active" ? "success" : "warning"}>
                  Plan: {member.planName}
                </Badge>
                <Badge variant="lime">{member.attendanceStreak}-Day Streak</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Today's Workout"
                value={`${completedExercises}/${todayExercises.length} Done`}
                delta={MOCK_WORKOUT_PLANS[0].title}
                deltaType="positive"
                icon={Dumbbell}
              />
              <StatCard
                label="Calories Logged"
                value={`${totalCaloriesToday} kcal`}
                delta="Goal: 2,400 kcal (Estimated)"
                deltaType="neutral"
                icon={Flame}
              />
              <StatCard
                label="Water Intake"
                value={`${(waterMl / 1000).toFixed(2)} L`}
                delta={`Target ${(waterGoalMl / 1000).toFixed(1)} L`}
                deltaType="positive"
                icon={Droplets}
              />
              <StatCard
                label="Live Club Occupancy"
                value={`${homeBranch.currentOccupancy}/${homeBranch.capacity}`}
                delta={`${homeBranch.name} • Quiet hours`}
                deltaType="neutral"
                icon={Activity}
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-7 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-[var(--text-main)]">
                      Body Weight Trend (kg)
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      6-week transformation tracker (Illustrative)
                    </p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setActiveTab("progress")}>
                    Log Check-In
                  </Button>
                </div>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weightHistory}>
                      <defs>
                        <linearGradient id="memberWeightGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B7F34A" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#B7F34A" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                      <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={12} />
                      <YAxis domain={["dataMin - 1", "dataMax + 1"]} stroke="var(--text-secondary)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border-color)",
                          borderRadius: 12,
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="weightKg"
                        stroke="#B7F34A"
                        strokeWidth={2.5}
                        fill="url(#memberWeightGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="lg:col-span-5 p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="font-semibold text-[var(--text-main)]">Quick Digital Pass</h2>
                    <Badge variant="lime">Demo QR</Badge>
                  </div>
                  <div className="rounded-2xl border border-[#B7F34A]/35 bg-gradient-to-br from-[#17201C] to-[#0B0F0E] p-5 text-[#F8FAF7]">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-widest text-[#B7F34A]">
                          FitFlow Club ID
                        </p>
                        <p className="mt-1 text-lg font-bold">{member.name}</p>
                        <p className="text-xs text-[#A6B0A8]">
                          {member.memberCode} • {member.branchName}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F8FAF7] p-1.5 text-[#0B0F0E] shrink-0">
                        <DynamicQrCode value={qrPayload} size={64} alt={`Entry QR for ${member.memberCode}`} />
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-[#A6B0A8]">
                      <span>Valid until {formatDate(effectiveExpiryDate)}</span>
                      <span className="text-[#B7F34A] font-mono">{qrNonce}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1"
                    onClick={() => {
                      setWaterMl((prev) => prev + 250);
                      showToast({
                        title: "Hydration Logged",
                        description: "+250 ml added to today's intake.",
                        variant: "info",
                      });
                    }}
                  >
                    <Droplets className="h-3.5 w-3.5 text-[#65A8FF]" /> +250 ml Water
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => setActiveTab("workouts")}>
                    Start Workout
                  </Button>
                </div>
              </Card>
            </div>
          </>
        )}

        {activeTab === "qr" && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-6 p-6 flex flex-col items-center text-center space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Badge variant="lime">Unique Scannable QR • {member.memberCode}</Badge>
                <Badge variant={isCurrentTokenUsed ? "error" : "success"}>
                  {isCurrentTokenUsed ? "Token Used (Refresh Required)" : "Token Ready"}
                </Badge>
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--text-main)]">
                  Scan at Turnstile or Reception Desk
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Bound to <span className="font-semibold text-[var(--text-main)]">{member.name}</span> ({member.branchName})
                </p>
              </div>
              <div className="rounded-3xl bg-[#F8FAF7] p-4 text-[#0B0F0E] shadow-xl border-4 border-[#B7F34A]/50">
                <DynamicQrCode value={qrPayload} size={184} alt={`Scannable QR Pass for ${member.name}`} />
              </div>
              <div className="w-full max-w-md rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs space-y-1">
                <p className="font-mono font-bold text-[#B7F34A] break-all">{qrPayload}</p>
                <p className="text-[var(--text-secondary)]">
                  Auto-rotates in <span className="font-semibold text-[var(--text-main)]">{qrCountdown}s</span> for single-use anti-replay protection (Simulated).
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button onClick={handleSimulateQrCheckIn} variant={isCurrentTokenUsed ? "danger" : "primary"}>
                  <ScanLine className="h-4 w-4" />
                  {isCurrentTokenUsed ? "Test Replay (Blocked)" : "Test Scan Check-In"}
                </Button>
                <Button variant="secondary" onClick={refreshQrPass}>
                  <RefreshCw className="h-4 w-4" /> Refresh QR
                </Button>
                <Button variant="outline" onClick={handleCopyQrPayload}>
                  <Copy className="h-4 w-4" /> Copy Payload
                </Button>
              </div>
            </Card>

            <Card className="lg:col-span-6 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-[var(--text-main)]">Recent Check-In History</h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Switch members at top-right or scan the QR above to see unique entries.
                  </p>
                </div>
                <Badge variant="default">{attendanceHistory.length} Visits</Badge>
              </div>
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {attendanceHistory.slice(0, 6).map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-main)]">
                        {rec.memberName} ({rec.memberCode}) • {rec.branchName}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {rec.checkInTime} • {rec.entryMethod}
                      </p>
                    </div>
                    <Badge variant={rec.status === "checked_in" ? "lime" : "default"}>
                      {rec.status === "checked_in" ? "Active Visit" : "Completed"}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "workouts" && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-main)]">
                    Today&apos;s Split: {MOCK_WORKOUT_PLANS[0].title}
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Coached by {member.trainerName} • Tap any exercise to mark set completion
                  </p>
                </div>
                <Badge variant="lime">
                  {completedExercises}/{todayExercises.length} Done
                </Badge>
              </div>
              <div className="space-y-2.5">
                {todayExercises.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => toggleExercise(ex.id)}
                    className="w-full text-left rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between hover:border-[#B7F34A]/50 transition-colors cursor-pointer"
                  >
                    <div>
                      <p
                        className={`text-sm font-semibold ${
                          ex.done ? "line-through text-[var(--text-secondary)]" : "text-[var(--text-main)]"
                        }`}
                      >
                        {ex.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)]">{ex.target}</p>
                    </div>
                    <CheckCircle2
                      className={`h-5 w-5 ${ex.done ? "text-[#39C977]" : "text-[var(--border-color)]"}`}
                    />
                  </button>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-5 p-5 flex flex-col items-center justify-center text-center space-y-4">
              <Timer className="h-7 w-7 text-[#B7F34A]" />
              <div>
                <h3 className="font-bold text-[var(--text-main)]">Interactive Rest Timer</h3>
                <p className="text-xs text-[var(--text-secondary)]">Stay disciplined between heavy sets</p>
              </div>
              <div className="text-5xl font-bold font-mono text-[var(--text-main)]">
                {String(Math.floor(restSeconds / 60)).padStart(2, "0")}:
                {String(restSeconds % 60).padStart(2, "0")}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setTimerRunning((v) => !v)}>
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {timerRunning ? "Pause" : "Start"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTimerRunning(false);
                    setRestSeconds(90);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset 90s
                </Button>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "diet" && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-8 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-main)]">
                    Daily Nutrition & Meal Log
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Estimated intake based on {MOCK_DIET_PLANS[0].title}
                  </p>
                </div>
                <Button size="sm" onClick={() => setMealModalOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Log Meal
                </Button>
              </div>
              <div className="space-y-2.5">
                {loggedMeals.map((meal, idx) => (
                  <div
                    key={`${meal.name}-${idx}`}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-main)]">{meal.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{meal.summary}</p>
                    </div>
                    <Badge variant="lime">{meal.calories} kcal</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-4 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[var(--text-main)]">Water Tracker</h3>
                <Droplets className="h-5 w-5 text-[#65A8FF]" />
              </div>
              <p className="text-3xl font-bold text-[var(--text-main)]">
                {waterMl} <span className="text-sm font-normal text-[var(--text-secondary)]">/ {waterGoalMl} ml</span>
              </p>
              <div className="h-3 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                <div
                  className="h-full bg-[#65A8FF] transition-all"
                  style={{ width: `${Math.min(100, Math.round((waterMl / waterGoalMl) * 100))}%` }}
                />
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="flex-1" onClick={() => setWaterMl((w) => w + 250)}>
                  +250 ml
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => setWaterMl((w) => w + 500)}>
                  +500 ml
                </Button>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "progress" && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-8 p-5">
              <h2 className="text-lg font-bold text-[var(--text-main)] mb-4">
                Body Weight & Composition Progress
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weightHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="week" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis domain={["dataMin - 1", "dataMax + 1"]} stroke="var(--text-secondary)" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-color)",
                        borderRadius: 12,
                      }}
                    />
                    <Area type="monotone" dataKey="weightKg" stroke="#B7F34A" fill="#B7F34A" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="lg:col-span-4 p-5 space-y-4">
              <h3 className="font-bold text-[var(--text-main)]">Log New Check-In Weight</h3>
              <form onSubmit={handleLogWeight} className="space-y-4">
                <FieldLabel label="Current Weight (kg)">
                  <Input
                    type="number"
                    step="0.1"
                    value={newWeightKg}
                    onChange={(e) => setNewWeightKg(e.target.value)}
                  />
                </FieldLabel>
                <Button type="submit" className="w-full">
                  Update Progress Chart
                </Button>
              </form>
              <div className="pt-3 border-t border-[var(--border-color)] text-xs text-[var(--text-secondary)] space-y-1">
                <p>Assigned Coach: <span className="text-[var(--text-main)] font-medium">{member.trainerName}</span></p>
                <p>Goal: <span className="text-[var(--text-main)] font-medium">{member.goal}</span></p>
              </div>
            </Card>
          </div>
        )}

        {activeTab === "classes" && (
          <div className="space-y-5">
            <Card className="p-5 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">Group Fitness Schedule</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Reserve or cancel class spots across FitFlow clubs.
                </p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {memberClasses.map((cls) => {
                  const isBooked = bookedClassIds.includes(cls.id);
                  return (
                    <Card key={cls.id} className="p-4 bg-[var(--bg-elevated)] space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="lime">{cls.category}</Badge>
                          <h3 className="mt-2 font-bold text-[var(--text-main)]">{cls.title}</h3>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {cls.trainerName} • {cls.branchName} ({cls.studio})
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[var(--text-main)]">
                          {cls.booked + (isBooked ? 1 : 0)}/{cls.capacity}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
                        <span className="text-xs text-[var(--text-secondary)]">{cls.dayTime}</span>
                        <Button
                          size="sm"
                          variant={isBooked ? "outline" : "primary"}
                          onClick={() => toggleBookClass(cls.id, cls.title)}
                        >
                          {isBooked ? "Cancel Spot" : "Book Spot"}
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-semibold text-[var(--text-main)]">Upcoming 1-on-1 PT Session</h3>
              {MOCK_PT_SESSIONS.slice(0, 2).map((s) => (
                <div
                  key={s.id}
                  className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">{s.focus}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {s.trainerName} • {s.timeSlot} • {s.remainingSessions} credits left
                    </p>
                  </div>
                  <Badge variant="info">{s.status.replace("_", " ")}</Badge>
                </div>
              ))}
            </Card>
          </div>
        )}

        {activeTab === "billing" && (
          <div className="space-y-5">
            {/* In-App Payment Gateway Hero Card */}
            <Card className="p-5 sm:p-6 bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-elevated)] border-[#B7F34A]/30">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="lime">In-App Payment Gateway (Sandbox)</Badge>
                    <Badge variant={effectivePendingBalance > 0 ? "warning" : "success"}>
                      {effectivePendingBalance > 0
                        ? `Due: ${formatCurrency(effectivePendingBalance)}`
                        : "Account Clear • Auto-Reminders Active"}
                    </Badge>
                  </div>
                  <h2 className="text-xl font-bold text-[var(--text-main)]">
                    Pay Fees or Renew {member.planName} Inside FitFlow
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                    Current Validity: <span className="font-semibold text-[var(--text-main)]">{formatDate(effectiveExpiryDate)}</span> • Registered Mobile:{" "}
                    <span className="font-semibold text-[var(--text-main)]">{member.phone}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  <Button
                    onClick={() => {
                      setCheckoutPlanId(member.planId);
                      setCheckoutOpen(true);
                    }}
                  >
                    <IndianRupee className="h-4 w-4" />
                    {effectivePendingBalance > 0
                      ? `Pay Due ${formatCurrency(effectivePendingBalance)}`
                      : `Pay / Renew Early (${formatCurrency(selectedCheckoutPlan.price)})`}
                  </Button>
                </div>
              </div>
            </Card>

            {/* Automatic Pre-Due Alert Schedule (-7d, -3d, -2d, -1d) */}
            <Card className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[var(--accent-text)]" />
                    <h3 className="text-base font-bold text-[var(--text-main)]">
                      Automatic Payment Alert Schedule (Registered Mobile)
                    </h3>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    Alerts are scheduled <span className="font-semibold text-[var(--text-main)]">1 week (7d), 3 days, 2 days, and 1 day</span> before payment due date to{" "}
                    <span className="font-mono font-semibold text-[var(--text-main)]">{member.phone}</span> (Simulated Dev Dispatch).
                  </p>
                </div>
                <Badge variant="info">WhatsApp + SMS + Push</Badge>
              </div>

              <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {reminderSchedule.map((item) => (
                  <div
                    key={item.daysBefore}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={item.daysBefore === 1 ? "warning" : "lime"}>
                          -{item.daysBefore} {item.daysBefore === 1 ? "Day" : "Days"}
                        </Badge>
                        <button
                          type="button"
                          onClick={() =>
                            setReminderSchedule((prev) =>
                              prev.map((r) =>
                                r.daysBefore === item.daysBefore ? { ...r, enabled: !r.enabled } : r
                              )
                            )
                          }
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-full cursor-pointer ${
                            item.enabled
                              ? "bg-[#39C977]/20 text-[var(--status-success)]"
                              : "bg-[var(--bg-card)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {item.enabled ? "ON" : "PAUSED"}
                        </button>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-[var(--text-main)]">{item.title}</p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {item.channel} • {member.phone}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTriggerSimulatedReminder(item.daysBefore)}
                    >
                      <Send className="h-3 w-3" /> Preview Alert
                    </Button>
                  </div>
                ))}
              </div>

              {lastDispatchedAlert && (
                <div className="rounded-xl border border-[#B7F34A]/40 bg-[#B7F34A]/10 px-4 py-3 text-xs text-[var(--text-main)] flex items-start gap-2.5">
                  <Smartphone className="h-4 w-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Latest Simulated Alert Message Preview:</p>
                    <p className="mt-0.5 text-[var(--text-secondary)]">{lastDispatchedAlert}</p>
                  </div>
                </div>
              )}
            </Card>

            {/* Invoice History Table */}
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-main)]">
                    Payments & GST Tax Invoices (INR)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Membership billing receipts and tax invoice previews.
                  </p>
                </div>
                <Badge variant="success">Razorpay / UPI Sandbox</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-secondary)]">
                      <th className="py-3 pr-4">Invoice #</th>
                      <th className="py-3 pr-4">Description</th>
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Mode</th>
                      <th className="py-3 pr-4">Amount</th>
                      <th className="py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {memberPayments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-mono text-xs">{p.invoiceNumber}</td>
                        <td className="py-3 pr-4 font-medium text-[var(--text-main)]">{p.description}</td>
                        <td className="py-3 pr-4 text-xs text-[var(--text-secondary)]">
                          {formatDate(p.date)}
                        </td>
                        <td className="py-3 pr-4 uppercase text-xs">{p.method}</td>
                        <td className="py-3 pr-4 font-bold">{formatCurrency(p.amount)}</td>
                        <td className="py-3 text-right">
                          <Button size="sm" variant="outline" onClick={() => setInvoicePreview(p)}>
                            <FileText className="h-3.5 w-3.5" /> View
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

        {activeTab === "settings" && (
          <Card className="p-6 max-w-2xl space-y-4">
            <h2 className="text-lg font-bold text-[var(--text-main)]">Member Account Preferences</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <FieldLabel label="Full Name">
                <Input defaultValue={member.name} />
              </FieldLabel>
              <FieldLabel label="Mobile (+91)">
                <Input defaultValue={member.phone} />
              </FieldLabel>
              <FieldLabel label="Email Address">
                <Input defaultValue={member.email} />
              </FieldLabel>
              <FieldLabel label="Home Branch">
                <Input defaultValue={member.branchName} />
              </FieldLabel>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-[#B7F34A]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-main)]">WhatsApp & Push Reminders</p>
                  <p className="text-xs text-[var(--text-secondary)]">Class alerts 30 mins before start (Demo)</p>
                </div>
              </div>
              <Badge variant="lime">Enabled</Badge>
            </div>
            <Button
              onClick={() =>
                showToast({
                  title: "Preferences Saved",
                  description: "Member profile updated locally (Demo).",
                  variant: "success",
                })
              }
            >
              Save Changes
            </Button>
          </Card>
        )}
      </div>

      <Modal open={mealModalOpen} onClose={() => setMealModalOpen(false)} title="Log Custom Meal">
        <form onSubmit={handleLogMeal} className="space-y-4">
          <FieldLabel label="Meal Name">
            <Input
              placeholder="e.g. Evening Post-Workout Shake"
              value={customMealName}
              onChange={(e) => setCustomMealName(e.target.value)}
              required
            />
          </FieldLabel>
          <FieldLabel label="Food Summary">
            <Input
              placeholder="e.g. 1 scoop whey, oats & 1 banana"
              value={customMealSummary}
              onChange={(e) => setCustomMealSummary(e.target.value)}
            />
          </FieldLabel>
          <FieldLabel label="Estimated Calories (kcal)">
            <Input
              type="number"
              value={customMealCals}
              onChange={(e) => setCustomMealCals(e.target.value)}
            />
          </FieldLabel>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setMealModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Entry</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(invoicePreview)}
        onClose={() => setInvoicePreview(null)}
        title={invoicePreview ? `GST Invoice • ${invoicePreview.invoiceNumber}` : "GST Invoice"}
      >
        {invoicePreview && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl bg-[var(--bg-elevated)] p-4 space-y-2 border border-[var(--border-color)]">
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Billed To</span>
                <span className="font-semibold text-[var(--text-main)]">{member.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Plan / Item</span>
                <span className="font-semibold text-[var(--text-main)]">{invoicePreview.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-secondary)]">Payment Mode</span>
                <span>{invoicePreview.method}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-color)] pt-2">
                <span className="font-semibold">Total Paid (incl. 18% GST)</span>
                <span className="font-bold text-[#B7F34A]">{formatCurrency(invoicePreview.amount)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setInvoicePreview(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  showToast({
                    title: "Invoice PDF Generated",
                    description: `${invoicePreview.invoiceNumber}.pdf ready (Demo).`,
                    variant: "success",
                  });
                  setInvoicePreview(null);
                }}
              >
                Download PDF
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* In-App Razorpay / Cashfree Sandbox Gateway Checkout Modal */}
      <Modal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        title="FitFlow In-App Payment Checkout (Sandbox)"
        subtitle="Simulated Razorpay / Cashfree UPI & Card flow — no real debit occurs"
      >
        <form onSubmit={handleSimulatedGatewayCheckout} className="space-y-4">
          {effectivePendingBalance === 0 && (
            <FieldLabel label="Select Renewal Plan (INR)">
              <Select
                value={checkoutPlanId}
                onChange={(e) => setCheckoutPlanId(e.target.value)}
              >
                {MOCK_MEMBERSHIP_PLANS.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.name} — {formatCurrency(pl.price)} / {pl.durationDays} days
                  </option>
                ))}
              </Select>
            </FieldLabel>
          )}

          <div>
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Choose Payment Method
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "upi_id", label: "UPI App / ID" },
                { id: "upi_qr", label: "Scan UPI QR" },
                { id: "card", label: "RuPay / Card" },
                { id: "netbanking", label: "NetBanking" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setGatewayChannel(m.id as typeof gatewayChannel)}
                  className={`rounded-xl border px-2.5 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    gatewayChannel === m.id
                      ? "border-[#B7F34A] bg-[#B7F34A]/15 text-[var(--text-main)]"
                      : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {gatewayChannel === "upi_id" && (
            <div className="space-y-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5">
              <div className="flex flex-wrap gap-1.5">
                {["PhonePe", "Google Pay", "Paytm", "BHIM"].map((app) => (
                  <span
                    key={app}
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-2 py-1 text-[11px] font-medium"
                  >
                    {app}
                  </span>
                ))}
              </div>
              <FieldLabel label="Enter UPI ID">
                <Input
                  value={upiHandle}
                  onChange={(e) => setUpiHandle(e.target.value)}
                  placeholder="name@okhdfcbank"
                  required
                />
              </FieldLabel>
            </div>
          )}

          {gatewayChannel === "upi_qr" && (
            <div className="flex flex-col items-center text-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-4 space-y-2">
              <div className="rounded-2xl bg-[#F8FAF7] p-2.5">
                <DynamicQrCode value={upiIntentUri} size={136} alt="Simulated UPI Intent QR" />
              </div>
              <p className="text-xs font-semibold text-[var(--text-main)]">
                Scan with PhonePe / GPay / Paytm ({formatCurrency(payableAmount)})
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Sandbox UPI Intent: vajrafitness@icici
              </p>
            </div>
          )}

          {gatewayChannel === "card" && (
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 space-y-2 text-xs">
              <p className="font-semibold text-[var(--text-main)]">Test RuPay / Visa Sandbox Card</p>
              <p className="font-mono text-[var(--text-secondary)]">4111 •••• •••• 1111 • Exp 12/29</p>
            </div>
          )}

          {gatewayChannel === "netbanking" && (
            <FieldLabel label="Select Bank">
              <Select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)}>
                <option value="HDFC Bank">HDFC Bank</option>
                <option value="ICICI Bank">ICICI Bank</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Axis Bank">Axis Bank</option>
              </Select>
            </FieldLabel>
          )}

          <div className="rounded-xl bg-[var(--bg-secondary)] border border-[var(--border-color)] p-3.5 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Taxable Value</span>
              <span>{formatCurrency(Math.round(payableAmount / 1.18))}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Included 18% GST (CGST + SGST)</span>
              <span>{formatCurrency(payableAmount - Math.round(payableAmount / 1.18))}</span>
            </div>
            <div className="flex justify-between pt-1.5 border-t border-[var(--border-color)] font-bold text-sm">
              <span>Total Payable (INR)</span>
              <span className="text-[var(--accent-text)]">{formatCurrency(payableAmount)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCheckoutOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={processingGateway}>
              <Check className="h-4 w-4" />
              {processingGateway
                ? "Simulating Gateway..."
                : `Pay ${formatCurrency(payableAmount)} (Sandbox)`}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
