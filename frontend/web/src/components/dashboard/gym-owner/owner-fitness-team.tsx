"use client";

import React, { useState } from "react";
import {
  Apple,
  CalendarDays,
  CheckCircle2,
  Clock,
  Dumbbell,
  Play,
  Plus,
  QrCode,
  ShieldCheck,
  UserCheck,
  UserRound,
  Users,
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
import { Badge, Button, Card, Input, Modal, Select, StatCard } from "@/components/ui/primitives";
import {
  HOURLY_ATTENDANCE_SERIES,
  MOCK_CLASSES,
  MOCK_DIET_PLANS,
  MOCK_EXERCISES,
  MOCK_PT_PACKAGES,
  MOCK_PT_SESSIONS,
  MOCK_STAFF,
  MOCK_TRAINERS,
  MOCK_WORKOUT_PLANS,
} from "@/mock-data/gym-data";
import {
  AttendanceRecord,
  FitnessClass,
  PtPackage,
  PtSession,
  Trainer,
  WorkoutPlan,
} from "@/types/fitflow";
import { cn, formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";

interface OwnerFitnessTeamProps {
  mode:
    | "attendance"
    | "trainers"
    | "staff"
    | "pt"
    | "classes"
    | "workouts"
    | "diets";
  selectedBranch: string;
  attendance: AttendanceRecord[];
  onSimulateCheckIn: (memberCode: string) => void;
  onCheckOut: (id: string) => void;
}

export function OwnerFitnessTeam({
  mode,
  selectedBranch,
  attendance,
  onSimulateCheckIn,
  onCheckOut,
}: OwnerFitnessTeamProps) {
  const { showToast } = useApp();
  const isOverall = selectedBranch === "all";
  const targetBranchName = isOverall ? "Indiranagar Flagship" : selectedBranch;
  const [trainers, setTrainers] = useState<Trainer[]>(MOCK_TRAINERS);
  const [workouts, setWorkouts] = useState<WorkoutPlan[]>(MOCK_WORKOUT_PLANS);
  const [classes, setClasses] = useState<FitnessClass[]>(MOCK_CLASSES);
  const [classCategoryFilter, setClassCategoryFilter] = useState<string>("All");
  const [addClassOpen, setAddClassOpen] = useState(false);
  const [clsTitle, setClsTitle] = useState("");
  const [clsCategory, setClsCategory] = useState<FitnessClass["category"]>("HIIT");
  const [clsStudio, setClsStudio] = useState("Turf Arena A");
  const [clsCapacity, setClsCapacity] = useState("20");

  const [ptPackages, setPtPackages] = useState<PtPackage[]>(MOCK_PT_PACKAGES);
  const [ptSessions, setPtSessions] = useState<PtSession[]>(MOCK_PT_SESSIONS);
  const [addPtPkgOpen, setAddPtPkgOpen] = useState(false);
  const [pkgName, setPkgName] = useState("");
  const [pkgSessions, setPkgSessions] = useState("12");
  const [pkgPrice, setPkgPrice] = useState("14999");
  const [addPtSessionOpen, setAddPtSessionOpen] = useState(false);
  const [ptMemberName, setPtMemberName] = useState("");
  const [ptFocus, setPtFocus] = useState("Strength & Conditioning");
  const [ptTrainer, setPtTrainer] = useState(MOCK_TRAINERS[0].name);
  const [qrInput, setQrInput] = useState("FF-1042");

  const [addTrainerOpen, setAddTrainerOpen] = useState(false);
  const [tName, setTName] = useState("");
  const [tSpec, setTSpec] = useState("");

  const [newWorkoutTitle, setNewWorkoutTitle] = useState("");
  const [newWorkoutGoal, setNewWorkoutGoal] = useState("Strength & Hypertrophy");

  const visibleTrainers = isOverall
    ? trainers
    : trainers.filter((t) => t.branchName === selectedBranch);
  const visibleStaff = isOverall
    ? MOCK_STAFF
    : MOCK_STAFF.filter((s) => s.branchName === selectedBranch);
  const visiblePtSessions = isOverall
    ? ptSessions
    : ptSessions.filter((s) => s.branchName === selectedBranch);
  const branchScopedClasses = isOverall
    ? classes
    : classes.filter((c) => c.branchName === selectedBranch);

  if (mode === "attendance") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">Live Attendance & QR Entry</h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Simulated check-in/check-out log and peak hours occupancy chart ({attendance.length} logs shown).
            </p>
          </div>
          <Badge variant="lime">Gate Simulator Active</Badge>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-5 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F34A]/15 text-[#B7F34A]">
                <QrCode className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--text-main)]">QR Scanner Mockup</h2>
                <p className="text-xs text-[var(--text-secondary)]">Simulate scanning a member pass</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Input
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Enter Member Code (e.g. FF-1042)"
              />
              <Button onClick={() => onSimulateCheckIn(qrInput)}>Scan (Demo)</Button>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Note: This simulates a check-in event in local state; no live turnstile hardware is connected.
            </p>
          </Card>

          <Card className="lg:col-span-7 p-5">
            <h2 className="text-base font-semibold text-[var(--text-main)] mb-3">Peak Hours Chart</h2>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={HOURLY_ATTENDANCE_SERIES}>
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
                  <Bar dataKey="checkIns" fill="#B7F34A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Branch</th>
                  <th className="px-5 py-3.5">Method</th>
                  <th className="px-5 py-3.5">Check-In</th>
                  <th className="px-5 py-3.5">Check-Out</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {attendance.map((rec) => (
                  <tr key={rec.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold">{rec.memberName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{rec.memberCode}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{rec.branchName}</td>
                    <td className="px-5 py-3.5"><Badge>{rec.entryMethod}</Badge></td>
                    <td className="px-5 py-3.5">{rec.checkInTime}</td>
                    <td className="px-5 py-3.5">{rec.checkOutTime ?? "Inside Club"}</td>
                    <td className="px-5 py-3.5 text-right">
                      {rec.status === "checked_in" ? (
                        <Button variant="outline" size="sm" onClick={() => onCheckOut(rec.id)}>
                          Check Out
                        </Button>
                      ) : (
                        <Badge variant="default">Completed</Badge>
                      )}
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

  if (mode === "trainers") {
    const addTrainer = (e: React.FormEvent) => {
      e.preventDefault();
      if (!tName.trim()) return;
      setTrainers((prev) => [
        {
          id: `tr-${Date.now()}`,
          name: tName.trim(),
          specialty: tSpec.trim() || "Strength & Mobility",
          email: `${tName.toLowerCase().replace(/\s+/g, ".")}@fitflow.example`,
          phone: "+91 98450 20244",
          branchName: targetBranchName,
          assignedMembers: 0,
          sessionsThisMonth: 0,
          rating: 5.0,
          commissionRate: 30,
          monthlyCommission: 0,
          status: "available",
          bio: "Newly onboarded FitFlow coach.",
        },
        ...prev,
      ]);
      setTName("");
      setTSpec("");
      setAddTrainerOpen(false);
      showToast({ title: "Trainer added to roster (Demo)", variant: "success" });
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">Trainer Management</h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Assigned clients, PT sessions, ratings, and monthly commissions.
            </p>
          </div>
          <Button onClick={() => setAddTrainerOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Trainer
          </Button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {visibleTrainers.map((t) => (
            <Card key={t.id} className="p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F34A]/15 text-[#B7F34A]">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[var(--text-main)]">{t.name}</h2>
                    <p className="text-xs text-[var(--text-secondary)]">{t.specialty}</p>
                  </div>
                </div>
                <Badge variant={t.status === "available" ? "success" : "info"}>
                  {t.status.replace("_", " ")}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{t.bio}</p>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg-secondary)] p-3 text-center">
                <div>
                  <p className="text-[10px] text-[var(--text-secondary)]">Clients</p>
                  <p className="text-sm font-bold">{t.assignedMembers}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--text-secondary)]">Sessions</p>
                  <p className="text-sm font-bold">{t.sessionsThisMonth}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[var(--text-secondary)]">Commission</p>
                  <p className="text-sm font-bold text-[#B7F34A]">{formatCurrency(t.monthlyCommission)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Modal open={addTrainerOpen} onClose={() => setAddTrainerOpen(false)} title="Add Personal Trainer">
          <form onSubmit={addTrainer} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Trainer Name</label>
              <Input value={tName} onChange={(e) => setTName(e.target.value)} required placeholder="Coach Vikram Chauhan" className="mt-1.5" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Specialty</label>
              <Input value={tSpec} onChange={(e) => setTSpec(e.target.value)} placeholder="Olympic Lifting & Mobility" className="mt-1.5" />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddTrainerOpen(false)}>Cancel</Button>
              <Button type="submit">Add Trainer</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === "staff") {
    return (
      <div className="space-y-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-main)]">Staff Roles & Permissions</h1>
            <Badge variant={isOverall ? "lime" : "info"}>
              {isOverall ? "Overall (All Branches)" : selectedBranch}
            </Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Front-desk and branch operations permissions matrix.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {visibleStaff.map((s) => (
            <Card key={s.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="lime">{s.role}</Badge>
                <ShieldCheck className="h-4 w-4 text-[#39C977]" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[var(--text-main)]">{s.name}</h2>
                <p className="text-xs text-[var(--text-secondary)]">{s.branchName} • {s.shift}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-color)]">
                {s.permissions.map((perm) => (
                  <Badge key={perm} variant="default">{perm}</Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "pt") {
    const activeBuyers = ptPackages.reduce((s, p) => s + p.activeBuyers, 0);
    const estPtRevenue = ptPackages.reduce((s, p) => s + p.price * p.activeBuyers, 0);
    const scheduledCount = visiblePtSessions.filter((s) => s.status !== "completed").length;
    const completedCount = visiblePtSessions.filter((s) => s.status === "completed").length;

    const handleCreatePtPackage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!pkgName.trim()) return;
      const created: PtPackage = {
        id: `ptp-${Date.now()}`,
        name: pkgName.trim(),
        sessionsCount: Math.max(1, Number(pkgSessions) || 12),
        validityDays: 60,
        price: Number(pkgPrice) || 14999,
        trainerTier: "Senior Coach",
        activeBuyers: 0,
        description: "Custom 1-on-1 personal training bundle with guided workout & progress check-ins.",
      };
      setPtPackages((prev) => [created, ...prev]);
      setPkgName("");
      setAddPtPkgOpen(false);
      showToast({ title: "PT Package created (Demo)", variant: "success" });
    };

    const handleBookPtSession = (e: React.FormEvent) => {
      e.preventDefault();
      if (!ptMemberName.trim()) return;
      const created: PtSession = {
        id: `pts-${Date.now()}`,
        memberName: ptMemberName.trim(),
        memberCode: `FF-${Math.floor(1050 + Math.random() * 90)}`,
        trainerName: ptTrainer,
        branchName: targetBranchName,
        packageName: ptPackages[0]?.name ?? "12-Session Transformation Pack",
        focus: ptFocus.trim() || "1-on-1 Coaching",
        timeSlot: "Tomorrow • 11:00 AM",
        remainingSessions: 11,
        status: "scheduled",
      };
      setPtSessions((prev) => [created, ...prev]);
      setPtMemberName("");
      setAddPtSessionOpen(false);
      showToast({ title: `PT session booked for ${created.memberName} (Demo)`, variant: "success" });
    };

    const advanceSession = (id: string) => {
      setPtSessions((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s;
          if (s.status === "scheduled") {
            showToast({ title: `Started PT session with ${s.memberName}`, variant: "info" });
            return { ...s, status: "in_progress" };
          }
          if (s.status === "in_progress") {
            showToast({
              title: `Completed PT session for ${s.memberName}`,
              description: "Deducted 1 session from active PT balance (Demo).",
              variant: "success",
            });
            return {
              ...s,
              status: "completed",
              remainingSessions: Math.max(0, s.remainingSessions - 1),
            };
          }
          return s;
        }),
      );
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Personal Training Packages & 1-on-1 Sessions
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Manage PT bundles, track remaining client session balances, and verify 1-on-1 coaching sessions.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setAddPtPkgOpen(true)}>
              <Plus className="h-4 w-4" />
              Create PT Package
            </Button>
            <Button onClick={() => setAddPtSessionOpen(true)}>
              <UserCheck className="h-4 w-4" />
              Book 1-on-1 Session
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active PT Clients" value={String(activeBuyers)} delta="Across 3 coaches" icon={Users} />
          <StatCard label="PT Package Value" value={formatCurrency(estPtRevenue)} delta="Active portfolio (Demo)" icon={UserCheck} />
          <StatCard label="Open / Live Sessions" value={String(scheduledCount)} delta="Today & tomorrow" icon={Clock} />
          <StatCard label="Completed Logged" value={String(completedCount + 163)} delta="This month" icon={CheckCircle2} />
        </div>

        {/* PT Packages */}
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--text-main)]">PT Packages Catalog</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {ptPackages.map((pkg) => (
              <Card key={pkg.id} className="p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="lime">{pkg.trainerTier}</Badge>
                    <span className="text-xs text-[var(--text-secondary)]">{pkg.validityDays}d validity</span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[var(--text-main)]">{pkg.name}</h3>
                  <p className="mt-1 text-2xl font-extrabold text-[#B7F34A]">
                    {formatCurrency(pkg.price)}
                    <span className="text-xs font-normal text-[var(--text-secondary)]">
                      {" "}
                      / {pkg.sessionsCount} sessions
                    </span>
                  </p>
                  <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {pkg.description}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs">
                  <span className="text-[var(--text-secondary)]">Active Buyers</span>
                  <span className="font-bold text-[var(--text-main)]">{pkg.activeBuyers} members</span>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* 1-on-1 PT Sessions Schedule */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--text-main)]">
              1-on-1 PT Sessions & Balance Verification
            </h2>
            <Badge variant="default">{visiblePtSessions.length} Sessions</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3">Member</th>
                  <th className="px-5 py-3">Coach & Branch</th>
                  <th className="px-5 py-3">Session Focus</th>
                  <th className="px-5 py-3">Time Slot</th>
                  <th className="px-5 py-3">Remaining</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {visiblePtSessions.map((s) => (
                  <tr key={s.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[var(--text-main)]">{s.memberName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{s.memberCode}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium">{s.trainerName}</p>
                      <p className="text-xs text-[var(--text-secondary)]">{s.branchName}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                      <p className="text-[var(--text-main)]">{s.focus}</p>
                      <p className="text-[11px]">{s.packageName}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">{s.timeSlot}</td>
                    <td className="px-5 py-3.5 font-semibold">{s.remainingSessions} left</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          s.status === "completed"
                            ? "success"
                            : s.status === "in_progress"
                            ? "lime"
                            : "info"
                        }
                      >
                        {s.status.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {s.status !== "completed" ? (
                        <Button size="sm" onClick={() => advanceSession(s.id)}>
                          <Play className="h-3.5 w-3.5" />
                          {s.status === "scheduled" ? "Start" : "Complete"}
                        </Button>
                      ) : (
                        <Badge variant="default">Verified</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Modal open={addPtPkgOpen} onClose={() => setAddPtPkgOpen(false)} title="Create PT Package">
          <form onSubmit={handleCreatePtPackage} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Package Title</label>
              <Input value={pkgName} onChange={(e) => setPkgName(e.target.value)} required placeholder="e.g. 16-Session Strength Builder" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Sessions Count</label>
                <Input type="number" min={1} value={pkgSessions} onChange={(e) => setPkgSessions(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Price (₹)</label>
                <Input type="number" min={500} value={pkgPrice} onChange={(e) => setPkgPrice(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddPtPkgOpen(false)}>Cancel</Button>
              <Button type="submit">Save Package</Button>
            </div>
          </form>
        </Modal>

        <Modal open={addPtSessionOpen} onClose={() => setAddPtSessionOpen(false)} title="Book 1-on-1 PT Session">
          <form onSubmit={handleBookPtSession} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Member Name</label>
              <Input value={ptMemberName} onChange={(e) => setPtMemberName(e.target.value)} required placeholder="e.g. Aarav Mehta" className="mt-1.5" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Assigned Coach</label>
              <Select value={ptTrainer} onChange={(e) => setPtTrainer(e.target.value)} className="mt-1.5 w-full">
                {trainers.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Training Focus</label>
              <Input value={ptFocus} onChange={(e) => setPtFocus(e.target.value)} className="mt-1.5" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddPtSessionOpen(false)}>Cancel</Button>
              <Button type="submit">Confirm PT Slot</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === "classes") {
    const categories = ["All", "HIIT", "Strength", "Mobility", "Spin", "Yoga"];
    const visibleClasses = branchScopedClasses.filter(
      (c) => classCategoryFilter === "All" || c.category === classCategoryFilter,
    );
    const totalCap = branchScopedClasses.reduce((s, c) => s + c.capacity, 0);
    const totalBooked = branchScopedClasses.reduce((s, c) => s + c.booked, 0);
    const fillPct = totalCap ? Math.round((totalBooked / totalCap) * 100) : 0;

    const handleScheduleClass = (e: React.FormEvent) => {
      e.preventDefault();
      if (!clsTitle.trim()) return;
      const created: FitnessClass = {
        id: `cls-${Date.now()}`,
        title: clsTitle.trim(),
        category: clsCategory,
        trainerName: visibleTrainers[0]?.name ?? trainers[0]?.name ?? "Coach Aria Patel",
        branchName: targetBranchName,
        dayTime: "Tomorrow • 06:30 PM",
        durationMin: 45,
        capacity: Math.max(5, Number(clsCapacity) || 20),
        booked: 1,
        studio: clsStudio,
      };
      setClasses((prev) => [created, ...prev]);
      setClsTitle("");
      setAddClassOpen(false);
      showToast({ title: `Scheduled group class "${created.title}" (Demo)`, variant: "success" });
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Group Classes & Studio Schedule
              </h1>
              <Badge variant={isOverall ? "lime" : "info"}>
                {isOverall ? "Overall (All Branches)" : selectedBranch}
              </Badge>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Studio capacities, instructor schedules, live spot bookings, and waitlists.
            </p>
          </div>
          <Button onClick={() => setAddClassOpen(true)}>
            <Plus className="h-4 w-4" />
            Schedule Class
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Scheduled Group Classes" value={String(branchScopedClasses.length)} delta={isOverall ? "Across studios" : selectedBranch} icon={CalendarDays} />
          <StatCard label="Booked Studio Spots" value={`${totalBooked} / ${totalCap}`} delta="Active reservations" icon={Users} />
          <StatCard label="Studio Fill Rate" value={`${fillPct}%`} delta="High demand" icon={CheckCircle2} />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setClassCategoryFilter(cat)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                classCategoryFilter === cat
                  ? "bg-[#B7F34A] text-[#0B0F0E]"
                  : "border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]",
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {visibleClasses.map((cls) => {
            const pct = Math.round((cls.booked / cls.capacity) * 100);
            const isFull = cls.booked >= cls.capacity;
            return (
              <Card key={cls.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="lime">{cls.category}</Badge>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {cls.branchName} • {cls.studio}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-[var(--text-main)]">{cls.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                      {cls.dayTime} ({cls.durationMin} min) • {cls.trainerName}
                    </p>
                  </div>
                  <Badge variant={isFull ? "warning" : "success"}>
                    {isFull ? "Full / Waitlist" : `${cls.capacity - cls.booked} open`}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                    <span>Capacity</span>
                    <span className="font-semibold text-[var(--text-main)]">
                      {cls.booked} / {cls.capacity} booked ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#B7F34A]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-[var(--border-color)] pt-3">
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={cls.booked <= 0}
                    onClick={() => {
                      setClasses((prev) =>
                        prev.map((c) =>
                          c.id === cls.id && c.booked > 0 ? { ...c, booked: c.booked - 1 } : c,
                        ),
                      );
                      showToast({ title: `Released 1 spot in ${cls.title} (Demo)`, variant: "info" });
                    }}
                  >
                    Release Spot
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isFull}
                    onClick={() => {
                      setClasses((prev) =>
                        prev.map((c) =>
                          c.id === cls.id && c.booked < c.capacity
                            ? { ...c, booked: c.booked + 1 }
                            : c,
                        ),
                      );
                      showToast({ title: `Added spot to ${cls.title} (Demo)`, variant: "success" });
                    }}
                  >
                    <CalendarDays className="h-3.5 w-3.5" />
                    {isFull ? "Class Full" : "Book Spot"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        <Modal open={addClassOpen} onClose={() => setAddClassOpen(false)} title="Schedule Group Class">
          <form onSubmit={handleScheduleClass} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Class Name</label>
              <Input value={clsTitle} onChange={(e) => setClsTitle(e.target.value)} required placeholder="e.g. Sunrise Vinyasa Yoga" className="mt-1.5" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Category</label>
                <Select value={clsCategory} onChange={(e) => setClsCategory(e.target.value as FitnessClass["category"])} className="mt-1.5 w-full">
                  <option value="HIIT">HIIT</option>
                  <option value="Strength">Strength</option>
                  <option value="Mobility">Mobility</option>
                  <option value="Spin">Spin</option>
                  <option value="Yoga">Yoga</option>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Studio</label>
                <Input value={clsStudio} onChange={(e) => setClsStudio(e.target.value)} className="mt-1.5" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">Capacity</label>
                <Input type="number" min={5} value={clsCapacity} onChange={(e) => setClsCapacity(e.target.value)} className="mt-1.5" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddClassOpen(false)}>Cancel</Button>
              <Button type="submit">Add Class</Button>
            </div>
          </form>
        </Modal>
      </div>
    );
  }

  if (mode === "workouts") {
    const createWorkout = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newWorkoutTitle.trim()) return;
      setWorkouts((prev) => [
        {
          id: `wp-${Date.now()}`,
          title: newWorkoutTitle.trim(),
          goal: newWorkoutGoal,
          level: "Intermediate",
          durationWeeks: 6,
          assignedCount: 1,
          trainerName: "Coach Meera Sharma",
          exercises: MOCK_EXERCISES.slice(0, 3).map((ex) => ex.name),
        },
        ...prev,
      ]);
      setNewWorkoutTitle("");
      showToast({ title: "Workout template saved (Demo)", variant: "success" });
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Workouts & Exercise Library</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Build reusable training splits and browse standardized movements.
          </p>
        </div>

        <Card className="p-5">
          <form onSubmit={createWorkout} className="flex flex-col sm:flex-row gap-3">
            <Input
              value={newWorkoutTitle}
              onChange={(e) => setNewWorkoutTitle(e.target.value)}
              placeholder="New Workout Plan Title (e.g. Full Body Athletic 3x)"
              className="flex-1"
            />
            <Select value={newWorkoutGoal} onChange={(e) => setNewWorkoutGoal(e.target.value)}>
              <option value="Strength & Hypertrophy">Strength & Hypertrophy</option>
              <option value="Fat Loss & Conditioning">Fat Loss & Conditioning</option>
              <option value="Mobility & Core">Mobility & Core</option>
            </Select>
            <Button type="submit">
              <Dumbbell className="h-4 w-4" />
              Save Plan
            </Button>
          </form>
        </Card>

        <div className="grid gap-4 md:grid-cols-3">
          {workouts.map((w) => (
            <Card key={w.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="lime">{w.level}</Badge>
                <span className="text-xs text-[var(--text-secondary)]">{w.durationWeeks} weeks</span>
              </div>
              <h2 className="text-base font-bold text-[var(--text-main)]">{w.title}</h2>
              <p className="text-xs text-[var(--text-secondary)]">{w.goal} • {w.assignedCount} members</p>
              <ul className="space-y-1 text-xs text-[var(--text-secondary)] border-t border-[var(--border-color)] pt-2.5">
                {w.exercises.map((ex) => (
                  <li key={ex} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#B7F34A]" />
                    <span>{ex}</span>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-[var(--text-main)] mb-3">Exercise Library</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {MOCK_EXERCISES.map((ex) => (
              <div key={ex.id} className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3">
                <Badge>{ex.muscleGroup}</Badge>
                <p className="mt-2 text-sm font-semibold text-[var(--text-main)]">{ex.name}</p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  {ex.defaultSets} × {ex.defaultReps}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  // Diet Plans
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">Diet & Nutrition Plans</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Macro targets and structured meal templates assigned by trainers.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {MOCK_DIET_PLANS.map((dp) => (
          <Card key={dp.id} className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Apple className="h-5 w-5 text-[#B7F34A]" />
                <h2 className="text-lg font-bold text-[var(--text-main)]">{dp.title}</h2>
              </div>
              <Badge variant="lime">{dp.goal}</Badge>
            </div>
            <div className="grid grid-cols-4 gap-2 rounded-xl bg-[var(--bg-secondary)] p-3 text-center">
              <div>
                <p className="text-[10px] text-[var(--text-secondary)]">Calories</p>
                <p className="text-sm font-bold">{dp.calories}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--text-secondary)]">Protein</p>
                <p className="text-sm font-bold text-[#B7F34A]">{dp.proteinGrams}g</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--text-secondary)]">Carbs</p>
                <p className="text-sm font-bold">{dp.carbsGrams}g</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--text-secondary)]">Fat</p>
                <p className="text-sm font-bold">{dp.fatGrams}g</p>
              </div>
            </div>
            <div className="space-y-2">
              {dp.meals.map((meal) => (
                <div
                  key={meal.name}
                  className="flex items-center justify-between rounded-xl border border-[var(--border-color)] px-3.5 py-2 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[var(--text-main)]">{meal.name}: </span>
                    <span className="text-[var(--text-secondary)]">{meal.summary}</span>
                  </div>
                  <span className="font-semibold shrink-0">{meal.calories} kcal</span>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

