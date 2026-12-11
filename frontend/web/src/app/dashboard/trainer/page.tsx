"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Apple,
  CalendarDays,
  ChartNoAxesCombined,
  CheckCircle2,
  Clock,
  Dumbbell,
  FileText,
  IndianRupee,
  Play,
  Plus,
  Settings,
  Star,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardNavItem, DashboardShell } from "@/components/layout/dashboard-shell";
import { useApp } from "@/components/providers/theme-provider";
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
  MOCK_DIET_PLANS,
  MOCK_EXERCISES,
  MOCK_MEMBERS,
  MOCK_PT_SESSIONS,
  MOCK_TRAINERS,
  MOCK_WORKOUT_PLANS,
} from "@/mock-data/gym-data";
import { formatCurrency, getInitials } from "@/lib/utils";
import { DietPlan, Member, PtSession, WorkoutPlan } from "@/types/fitflow";

const WEEKLY_PT_SERIES = [
  { day: "Mon", sessions: 6, commissions: 4800 },
  { day: "Tue", sessions: 5, commissions: 4000 },
  { day: "Wed", sessions: 7, commissions: 5600 },
  { day: "Thu", sessions: 4, commissions: 3200 },
  { day: "Fri", sessions: 8, commissions: 6400 },
  { day: "Sat", sessions: 6, commissions: 5100 },
  { day: "Sun", sessions: 3, commissions: 2400 },
];

const MOCK_PAYOUTS = [
  {
    id: "pay-t1",
    period: "Nov 16 – Nov 30, 2026",
    sessionsCount: 34,
    grossRevenue: 74000,
    commissionEarned: 25900,
    tdsDeducted: 2590,
    netPaid: 23310,
    mode: "NEFT • HDFC ••••4812",
    status: "settled",
  },
  {
    id: "pay-t2",
    period: "Nov 01 – Nov 15, 2026",
    sessionsCount: 30,
    grossRevenue: 64000,
    commissionEarned: 22400,
    tdsDeducted: 2240,
    netPaid: 20160,
    mode: "NEFT • HDFC ••••4812",
    status: "settled",
  },
  {
    id: "pay-t3",
    period: "Dec 01 – Dec 12, 2026",
    sessionsCount: 24,
    grossRevenue: 54000,
    commissionEarned: 18900,
    tdsDeducted: 1890,
    netPaid: 17010,
    mode: "Pending Cycle",
    status: "pending",
  },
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

export default function TrainerDashboardPage() {
  const { showToast } = useApp();
  const [activeTab, setActiveTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCoachId, setActiveCoachId] = useState(MOCK_TRAINERS[0].id);

  const [sessions, setSessions] = useState<PtSession[]>(MOCK_PT_SESSIONS);
  const [clients, setClients] = useState<Member[]>(MOCK_MEMBERS);
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>(MOCK_WORKOUT_PLANS);
  const [dietPlans, setDietPlans] = useState<DietPlan[]>(MOCK_DIET_PLANS);
  const [muscleFilter, setMuscleFilter] = useState("all");

  const [selectedClient, setSelectedClient] = useState<Member | null>(null);
  const [clientNote, setClientNote] = useState("");
  const [createWorkoutOpen, setCreateWorkoutOpen] = useState(false);
  const [createDietOpen, setCreateDietOpen] = useState(false);
  const [scheduleSessionOpen, setScheduleSessionOpen] = useState(false);

  const [newPlanTitle, setNewPlanTitle] = useState("");
  const [newPlanGoal, setNewPlanGoal] = useState("Strength & Hypertrophy");
  const [newPlanLevel, setNewPlanLevel] = useState<WorkoutPlan["level"]>("Intermediate");
  const [newPlanWeeks, setNewPlanWeeks] = useState("8");

  const [newDietTitle, setNewDietTitle] = useState("");
  const [newDietGoal, setNewDietGoal] = useState<DietPlan["goal"]>("Lean Muscle");
  const [newDietCalories, setNewDietCalories] = useState("2200");
  const [newDietProtein, setNewDietProtein] = useState("165");
  const [newDietCarbs, setNewDietCarbs] = useState("220");
  const [newDietFat, setNewDietFat] = useState("65");

  const [newSessionMemberId, setNewSessionMemberId] = useState(MOCK_MEMBERS[0].id);
  const [newSessionFocus, setNewSessionFocus] = useState("Posterior Chain & Core Stability");
  const [newSessionTime, setNewSessionTime] = useState("Tomorrow • 07:30 AM");

  const activeCoach = useMemo(
    () => MOCK_TRAINERS.find((t) => t.id === activeCoachId) ?? MOCK_TRAINERS[0],
    [activeCoachId]
  );

  const coachClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((m) => {
      const assigned = m.trainerName === activeCoach.name || m.trainerName !== "Unassigned";
      const matchesQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.goal.toLowerCase().includes(q);
      return assigned && matchesQ;
    });
  }, [clients, activeCoach.name, searchQuery]);

  const coachSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      return (
        !q ||
        s.memberName.toLowerCase().includes(q) ||
        s.focus.toLowerCase().includes(q) ||
        s.packageName.toLowerCase().includes(q)
      );
    });
  }, [sessions, searchQuery]);

  const filteredExercises = useMemo(
    () =>
      MOCK_EXERCISES.filter((ex) => {
        const matchesMuscle = muscleFilter === "all" || ex.muscleGroup === muscleFilter;
        const matchesSearch =
          !searchQuery.trim() ||
          ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          ex.equipment.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesMuscle && matchesSearch;
      }),
    [muscleFilter, searchQuery]
  );

  const navItems: DashboardNavItem[] = [
    { id: "overview", label: "Trainer Overview", icon: ChartNoAxesCombined },
    { id: "clients", label: "Assigned Clients", icon: Users, badge: String(coachClients.length) },
    {
      id: "schedule",
      label: "PT Schedule",
      icon: CalendarDays,
      badge: String(sessions.filter((s) => s.status !== "completed").length),
    },
    { id: "workouts", label: "Workout Plans", icon: Dumbbell },
    { id: "nutrition", label: "Diet & Macros", icon: Apple },
    { id: "commissions", label: "Commissions & INR", icon: Wallet },
    { id: "settings", label: "Coach Profile", icon: Settings },
  ];

  const handleStartSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, status: "in_progress" } : s))
    );
    showToast({
      title: "PT Session Started",
      description: "Member check-in verified and session timer active (Demo).",
      variant: "info",
    });
  };

  const handleCompleteSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "completed",
              remainingSessions: Math.max(0, s.remainingSessions - 1),
            }
          : s
      )
    );
    showToast({
      title: "PT Session Completed",
      description: "1 PT credit deducted and commission entry queued (Demo).",
      variant: "success",
    });
  };

  const handleScheduleSession = (e: React.FormEvent) => {
    e.preventDefault();
    const member = clients.find((c) => c.id === newSessionMemberId) ?? clients[0];
    const created: PtSession = {
      id: `pts-${Date.now()}`,
      memberName: member.name,
      memberCode: member.memberCode,
      trainerName: activeCoach.name,
      branchName: activeCoach.branchName,
      packageName: "12-Session Transformation Pack",
      focus: newSessionFocus.trim() || "Strength & Mobility",
      timeSlot: newSessionTime.trim() || "Tomorrow • 08:00 AM",
      remainingSessions: 8,
      status: "scheduled",
    };
    setSessions((prev) => [created, ...prev]);
    setScheduleSessionOpen(false);
    showToast({
      title: "Session Scheduled",
      description: `${member.name} booked with ${activeCoach.name}.`,
      variant: "success",
    });
  };

  const handleCreateWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) return;
    const plan: WorkoutPlan = {
      id: `wp-${Date.now()}`,
      title: newPlanTitle.trim(),
      goal: newPlanGoal.trim(),
      level: newPlanLevel,
      durationWeeks: Number(newPlanWeeks) || 8,
      assignedCount: 1,
      trainerName: activeCoach.name,
      exercises: ["Barbell Back Squat", "Incline Dumbbell Press", "Weighted Pull-Ups"],
    };
    setWorkoutPlans((prev) => [plan, ...prev]);
    setNewPlanTitle("");
    setCreateWorkoutOpen(false);
    showToast({
      title: "Workout Plan Published",
      description: `${plan.title} added to your coaching library.`,
      variant: "success",
    });
  };

  const handleCreateDiet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDietTitle.trim()) return;
    const cal = Number(newDietCalories) || 2200;
    const plan: DietPlan = {
      id: `dp-${Date.now()}`,
      title: newDietTitle.trim(),
      goal: newDietGoal,
      calories: cal,
      proteinGrams: Number(newDietProtein) || 160,
      carbsGrams: Number(newDietCarbs) || 220,
      fatGrams: Number(newDietFat) || 65,
      assignedCount: 1,
      meals: [
        { name: "Breakfast", summary: "Paneer/Egg whites, oats & almonds", calories: Math.round(cal * 0.25) },
        { name: "Lunch", summary: "Lean protein, brown rice & sautéed veggies", calories: Math.round(cal * 0.35) },
        { name: "Pre-Workout", summary: "Banana, black coffee & whey", calories: Math.round(cal * 0.15) },
        { name: "Dinner", summary: "Grilled tofu/chicken, millet roti & salad", calories: Math.round(cal * 0.25) },
      ],
    };
    setDietPlans((prev) => [plan, ...prev]);
    setNewDietTitle("");
    setCreateDietOpen(false);
    showToast({
      title: "Nutrition Plan Created",
      description: `${plan.title} is ready to assign to clients.`,
      variant: "success",
    });
  };

  const handleSaveClientNote = () => {
    if (!selectedClient || !clientNote.trim()) return;
    setClients((prev) =>
      prev.map((c) => (c.id === selectedClient.id ? { ...c, trainerName: activeCoach.name } : c))
    );
    showToast({
      title: "Coaching Log Saved",
      description: `Updated check-in feedback for ${selectedClient.name}.`,
      variant: "success",
    });
    setClientNote("");
    setSelectedClient(null);
  };

  return (
    <DashboardShell
      roleLabel="Trainer Portal"
      userName={activeCoach.name}
      userTitle={`${activeCoach.specialty} • ${activeCoach.branchName}`}
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      headerRight={
        <div className="flex items-center gap-2">
          <div className="hidden sm:block w-48">
            <Select
              value={activeCoachId}
              onChange={(e) => setActiveCoachId(e.target.value)}
              aria-label="Switch demo coach"
              className="h-9 text-xs"
            >
              {MOCK_TRAINERS.map((trainer) => (
                <option key={trainer.id} value={trainer.id}>
                  {trainer.name}
                </option>
              ))}
            </Select>
          </div>
          <Button size="sm" onClick={() => setScheduleSessionOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New PT Session
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {activeTab === "overview" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[var(--text-main)]">
                  Welcome back, {activeCoach.name}
                </h1>
                <p className="text-sm text-[var(--text-secondary)]">
                  Manage client transformations, verify PT sessions, and monitor monthly earnings in INR.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="lime">
                  <Star className="h-3 w-3 mr-1 fill-current" /> {activeCoach.rating.toFixed(1)} Coach Rating
                </Badge>
                <Badge variant="success">Available on Floor</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                label="Assigned Clients"
                value={String(activeCoach.assignedMembers)}
                delta="+4 new this month"
                deltaType="positive"
                icon={Users}
              />
              <StatCard
                label="Sessions This Month"
                value={String(activeCoach.sessionsThisMonth)}
                delta={`${sessions.filter((s) => s.status !== "completed").length} upcoming`}
                deltaType="positive"
                icon={CalendarDays}
              />
              <StatCard
                label="Monthly Commission"
                value={formatCurrency(activeCoach.monthlyCommission)}
                delta={`${activeCoach.commissionRate}% share rate`}
                deltaType="positive"
                icon={IndianRupee}
              />
              <StatCard
                label="Active Workout Plans"
                value={String(workoutPlans.length)}
                delta={`${dietPlans.length} diet templates`}
                deltaType="neutral"
                icon={Dumbbell}
              />
            </div>

            <div className="grid lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-7 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-[var(--text-main)]">
                      Weekly PT Session & Commission Flow
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Completed sessions and trainer share in INR (Illustrative)
                    </p>
                  </div>
                  <Badge variant="lime">This Week</Badge>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={WEEKLY_PT_SERIES}>
                      <defs>
                        <linearGradient id="trainerLime" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B7F34A" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#B7F34A" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                      <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
                      <YAxis stroke="var(--text-secondary)" fontSize={12} tickFormatter={(v) => `₹${v / 1000}k`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--bg-card)",
                          borderColor: "var(--border-color)",
                          borderRadius: 12,
                          color: "var(--text-main)",
                        }}
                        formatter={(value) => formatCurrency(Number(value ?? 0))}
                      />
                      <Area
                        type="monotone"
                        dataKey="commissions"
                        stroke="#B7F34A"
                        strokeWidth={2.5}
                        fill="url(#trainerLime)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="lg:col-span-5 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-[var(--text-main)]">Today&apos;s Coaching Queue</h2>
                    <button
                      onClick={() => setActiveTab("schedule")}
                      className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  <div className="space-y-3">
                    {sessions.slice(0, 3).map((s) => (
                      <div
                        key={s.id}
                        className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[var(--text-main)] truncate">
                            {s.memberName}
                          </p>
                          <p className="text-xs text-[var(--text-secondary)] truncate">
                            {s.focus} • {s.timeSlot}
                          </p>
                        </div>
                        {s.status === "scheduled" && (
                          <Button size="sm" onClick={() => handleStartSession(s.id)}>
                            <Play className="h-3 w-3" /> Start
                          </Button>
                        )}
                        {s.status === "in_progress" && (
                          <Button size="sm" variant="secondary" onClick={() => handleCompleteSession(s.id)}>
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#39C977]" /> Complete
                          </Button>
                        )}
                        {s.status === "completed" && <Badge variant="success">Done</Badge>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <span>Pending commission cycle</span>
                  <span className="font-semibold text-[var(--text-main)]">
                    {formatCurrency(18900)}
                  </span>
                </div>
              </Card>
            </div>
          </>
        )}

        {activeTab === "clients" && (
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">Assigned Athlete Roster</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Click any member to review measurements, check-in streak, and log coaching feedback.
                </p>
              </div>
              <Badge variant="lime">{coachClients.length} Clients Shown</Badge>
            </div>

            {coachClients.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No matching clients"
                description="Clear the search box to view all assigned members."
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {coachClients.map((client) => (
                  <Card
                    key={client.id}
                    className="p-4 bg-[var(--bg-elevated)] hover:border-[#B7F34A]/50 transition-all"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-[#0B0F0E]"
                          style={{ backgroundColor: client.avatarColor }}
                        >
                          {getInitials(client.name)}
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-main)]">{client.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {client.memberCode} • {client.branchName}
                          </p>
                        </div>
                      </div>
                      <Badge variant={client.status === "active" ? "success" : "warning"}>
                        {client.status}
                      </Badge>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-color)]">
                      <div>
                        <p className="text-[10px] text-[var(--text-secondary)]">Weight</p>
                        <p className="text-xs font-bold text-[var(--text-main)]">{client.weightKg} kg</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-secondary)]">Body Fat</p>
                        <p className="text-xs font-bold text-[var(--text-main)]">{client.bodyFatPct}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-[var(--text-secondary)]">Streak</p>
                        <p className="text-xs font-bold text-[#B7F34A]">{client.attendanceStreak}d</p>
                      </div>
                    </div>
                    <p className="mt-3 text-xs text-[var(--text-secondary)]">
                      Goal: <span className="text-[var(--text-main)] font-medium">{client.goal}</span>
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setSelectedClient(client)}
                      >
                        Log Progress Note
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        )}

        {activeTab === "schedule" && (
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">
                  Personal Training Sessions & Verification
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Start active floor sessions and verify completion to update remaining member credits.
                </p>
              </div>
              <Button size="sm" onClick={() => setScheduleSessionOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Book PT Slot
              </Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-secondary)]">
                    <th className="py-3 pr-4">Member</th>
                    <th className="py-3 pr-4">Focus & Package</th>
                    <th className="py-3 pr-4">Time Slot</th>
                    <th className="py-3 pr-4">Credits Left</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-color)]">
                  {coachSessions.map((s) => (
                    <tr key={s.id} className="hover:bg-[var(--bg-elevated)]/60">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[var(--text-main)]">{s.memberName}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{s.memberCode}</p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <p className="text-[var(--text-main)]">{s.focus}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{s.packageName}</p>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-[var(--text-secondary)]">{s.timeSlot}</td>
                      <td className="py-3.5 pr-4 font-semibold text-[var(--text-main)]">
                        {s.remainingSessions}
                      </td>
                      <td className="py-3.5 pr-4">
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
                      <td className="py-3.5 text-right">
                        {s.status === "scheduled" && (
                          <Button size="sm" onClick={() => handleStartSession(s.id)}>
                            Start Session
                          </Button>
                        )}
                        {s.status === "in_progress" && (
                          <Button size="sm" variant="secondary" onClick={() => handleCompleteSession(s.id)}>
                            Verify & Complete
                          </Button>
                        )}
                        {s.status === "completed" && (
                          <span className="text-xs text-[var(--text-secondary)]">Verified</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === "workouts" && (
          <div className="space-y-5">
            <Card className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-main)]">Workout Programs</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Structured multi-week splits ready to assign to your clients.
                  </p>
                </div>
                <Button size="sm" onClick={() => setCreateWorkoutOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Create Workout Plan
                </Button>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {workoutPlans.map((plan) => (
                  <Card key={plan.id} className="p-4 bg-[var(--bg-elevated)] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="lime">{plan.level}</Badge>
                      <span className="text-xs text-[var(--text-secondary)]">{plan.durationWeeks} weeks</span>
                    </div>
                    <h3 className="font-bold text-[var(--text-main)]">{plan.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">Goal: {plan.goal}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.exercises.map((ex) => (
                        <span
                          key={ex}
                          className="rounded-lg bg-[var(--bg-card)] px-2 py-1 text-[11px] border border-[var(--border-color)]"
                        >
                          {ex}
                        </span>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() =>
                        showToast({
                          title: "Workout Assigned",
                          description: `${plan.title} pushed to member mobile app (Demo).`,
                          variant: "success",
                        })
                      }
                    >
                      Assign to Client ({plan.assignedCount} active)
                    </Button>
                  </Card>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-semibold text-[var(--text-main)]">Exercise Library Reference</h3>
                <Select
                  value={muscleFilter}
                  onChange={(e) => setMuscleFilter(e.target.value)}
                  className="sm:w-44 h-9 text-xs"
                >
                  <option value="all">All Muscle Groups</option>
                  <option value="Legs">Legs</option>
                  <option value="Chest">Chest</option>
                  <option value="Back">Back</option>
                  <option value="Shoulders">Shoulders</option>
                  <option value="Conditioning">Conditioning</option>
                </Select>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredExercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-[var(--text-main)]">{ex.name}</p>
                      <Badge variant="default">{ex.muscleGroup}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      {ex.equipment} • {ex.defaultSets} sets × {ex.defaultReps} reps
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {activeTab === "nutrition" && (
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[var(--text-main)]">Nutrition & Macro Protocols</h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Illustrative meal frameworks synced with member calorie & hydration logs.
                </p>
              </div>
              <Button size="sm" onClick={() => setCreateDietOpen(true)}>
                <Plus className="h-3.5 w-3.5" /> Build Diet Plan
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {dietPlans.map((plan) => (
                <Card key={plan.id} className="p-5 bg-[var(--bg-elevated)] space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-[var(--text-main)]">{plan.title}</h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {plan.goal} • Assigned to {plan.assignedCount} clients
                      </p>
                    </div>
                    <Badge variant="lime">{plan.calories} kcal</Badge>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center rounded-xl bg-[var(--bg-card)] p-2.5 border border-[var(--border-color)] text-xs">
                    <div>
                      <span className="text-[var(--text-secondary)] block">Protein</span>
                      <span className="font-bold text-[var(--text-main)]">{plan.proteinGrams}g</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)] block">Carbs</span>
                      <span className="font-bold text-[var(--text-main)]">{plan.carbsGrams}g</span>
                    </div>
                    <div>
                      <span className="text-[var(--text-secondary)] block">Fat</span>
                      <span className="font-bold text-[var(--text-main)]">{plan.fatGrams}g</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {plan.meals.map((meal) => (
                      <div
                        key={meal.name}
                        className="flex items-center justify-between text-xs border-b border-[var(--border-color)] pb-1.5 last:border-0"
                      >
                        <div>
                          <span className="font-semibold text-[var(--text-main)]">{meal.name}: </span>
                          <span className="text-[var(--text-secondary)]">{meal.summary}</span>
                        </div>
                        <span className="font-medium text-[var(--text-main)]">{meal.calories} kcal</span>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        )}

        {activeTab === "commissions" && (
          <div className="space-y-5">
            <Card className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-lg font-bold text-[var(--text-main)]">
                    Commission Analytics (INR)
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Session counts & net trainer commissions per day (Demo)
                  </p>
                </div>
                <Badge variant="lime">{activeCoach.commissionRate}% Revenue Share</Badge>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={WEEKLY_PT_SERIES}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                    <XAxis dataKey="day" stroke="var(--text-secondary)" fontSize={12} />
                    <YAxis stroke="var(--text-secondary)" fontSize={12} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-color)",
                        borderRadius: 12,
                      }}
                      formatter={(val) => formatCurrency(Number(val ?? 0))}
                    />
                    <Bar dataKey="commissions" fill="#B7F34A" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="font-semibold text-[var(--text-main)] mb-4">Payout & TDS Statements</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-color)] text-xs uppercase text-[var(--text-secondary)]">
                      <th className="py-3 pr-4">Payout Cycle</th>
                      <th className="py-3 pr-4">Sessions</th>
                      <th className="py-3 pr-4">Gross Billing</th>
                      <th className="py-3 pr-4">Share ({activeCoach.commissionRate}%)</th>
                      <th className="py-3 pr-4">Net Payable</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Statement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-color)]">
                    {MOCK_PAYOUTS.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 pr-4 font-medium text-[var(--text-main)]">{p.period}</td>
                        <td className="py-3 pr-4">{p.sessionsCount}</td>
                        <td className="py-3 pr-4">{formatCurrency(p.grossRevenue)}</td>
                        <td className="py-3 pr-4">{formatCurrency(p.commissionEarned)}</td>
                        <td className="py-3 pr-4 font-bold text-[#B7F34A]">{formatCurrency(p.netPaid)}</td>
                        <td className="py-3 pr-4">
                          <Badge variant={p.status === "settled" ? "success" : "warning"}>
                            {p.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              showToast({
                                title: "Statement Ready",
                                description: `Downloaded commission slip for ${p.period} (Demo).`,
                                variant: "info",
                              })
                            }
                          >
                            <FileText className="h-3.5 w-3.5" /> Slip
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
          <Card className="p-6 max-w-2xl space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[var(--text-main)]">Coach Profile & Availability</h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Configure your floor availability and automated member reminders.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <FieldLabel label="Coach Name">
                <Input defaultValue={activeCoach.name} />
              </FieldLabel>
              <FieldLabel label="Primary Branch">
                <Input defaultValue={activeCoach.branchName} />
              </FieldLabel>
              <FieldLabel label="Email">
                <Input defaultValue={activeCoach.email} />
              </FieldLabel>
              <FieldLabel label="Mobile (+91)">
                <Input defaultValue={activeCoach.phone} />
              </FieldLabel>
            </div>
            <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-[#B7F34A]" />
                <div>
                  <p className="text-sm font-semibold text-[var(--text-main)]">Morning & Evening Shift Windows</p>
                  <p className="text-xs text-[var(--text-secondary)]">06:00 AM – 11:30 AM & 04:30 PM – 08:30 PM IST</p>
                </div>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
            <Button
              onClick={() =>
                showToast({
                  title: "Profile Saved",
                  description: "Trainer preferences updated locally (Demo).",
                  variant: "success",
                })
              }
            >
              <UserCheck className="h-4 w-4" /> Save Coach Profile
            </Button>
          </Card>
        )}
      </div>

      {/* Client note modal */}
      <Modal
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient ? `Coaching Note • ${selectedClient.name}` : "Coaching Note"}
      >
        {selectedClient && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
              <p className="font-semibold text-[var(--text-main)]">
                {selectedClient.planName} ({selectedClient.memberCode})
              </p>
              <p className="text-[var(--text-secondary)]">
                Goal: {selectedClient.goal} • Weight: {selectedClient.weightKg} kg • Last check-in:{" "}
                {selectedClient.lastCheckIn}
              </p>
            </div>
            <FieldLabel label="Session Observation / Next Target">
              <Input
                placeholder="e.g. Increased barbell back squat to 90 kg × 6 reps cleanly"
                value={clientNote}
                onChange={(e) => setClientNote(e.target.value)}
              />
            </FieldLabel>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setSelectedClient(null)}>
                Cancel
              </Button>
              <Button onClick={handleSaveClientNote}>
                <Activity className="h-4 w-4" /> Save Note
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Schedule PT session modal */}
      <Modal
        open={scheduleSessionOpen}
        onClose={() => setScheduleSessionOpen(false)}
        title="Schedule PT Session"
      >
        <form onSubmit={handleScheduleSession} className="space-y-4">
          <FieldLabel label="Select Client">
            <Select
              value={newSessionMemberId}
              onChange={(e) => setNewSessionMemberId(e.target.value)}
            >
              {clients.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.memberCode})
                </option>
              ))}
            </Select>
          </FieldLabel>
          <FieldLabel label="Training Focus">
            <Input
              value={newSessionFocus}
              onChange={(e) => setNewSessionFocus(e.target.value)}
              required
            />
          </FieldLabel>
          <FieldLabel label="Time Slot (IST)">
            <Input
              value={newSessionTime}
              onChange={(e) => setNewSessionTime(e.target.value)}
              required
            />
          </FieldLabel>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setScheduleSessionOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Confirm Slot</Button>
          </div>
        </form>
      </Modal>

      {/* Create workout modal */}
      <Modal
        open={createWorkoutOpen}
        onClose={() => setCreateWorkoutOpen(false)}
        title="Create Workout Plan"
      >
        <form onSubmit={handleCreateWorkout} className="space-y-4">
          <FieldLabel label="Program Title">
            <Input
              placeholder="e.g. 5-Day Athletic Power Split"
              value={newPlanTitle}
              onChange={(e) => setNewPlanTitle(e.target.value)}
              required
            />
          </FieldLabel>
          <FieldLabel label="Primary Goal">
            <Input
              value={newPlanGoal}
              onChange={(e) => setNewPlanGoal(e.target.value)}
              required
            />
          </FieldLabel>
          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Difficulty">
              <Select
                value={newPlanLevel}
                onChange={(e) => setNewPlanLevel(e.target.value as WorkoutPlan["level"])}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </Select>
            </FieldLabel>
            <FieldLabel label="Duration (Weeks)">
              <Input
                type="number"
                min={2}
                max={24}
                value={newPlanWeeks}
                onChange={(e) => setNewPlanWeeks(e.target.value)}
              />
            </FieldLabel>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreateWorkoutOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish Plan</Button>
          </div>
        </form>
      </Modal>

      {/* Create diet modal */}
      <Modal
        open={createDietOpen}
        onClose={() => setCreateDietOpen(false)}
        title="Build Nutrition Protocol"
      >
        <form onSubmit={handleCreateDiet} className="space-y-4">
          <FieldLabel label="Plan Title">
            <Input
              placeholder="e.g. Vegetarian High-Protein 2,200 kcal"
              value={newDietTitle}
              onChange={(e) => setNewDietTitle(e.target.value)}
              required
            />
          </FieldLabel>
          <FieldLabel label="Goal">
            <Select
              value={newDietGoal}
              onChange={(e) => setNewDietGoal(e.target.value as DietPlan["goal"])}
            >
              <option value="Lean Muscle">Lean Muscle</option>
              <option value="Fat Loss">Fat Loss</option>
              <option value="Athletic Performance">Athletic Performance</option>
              <option value="Maintenance">Maintenance</option>
            </Select>
          </FieldLabel>
          <div className="grid grid-cols-2 gap-3">
            <FieldLabel label="Daily Calories">
              <Input type="number" value={newDietCalories} onChange={(e) => setNewDietCalories(e.target.value)} />
            </FieldLabel>
            <FieldLabel label="Protein (g)">
              <Input type="number" value={newDietProtein} onChange={(e) => setNewDietProtein(e.target.value)} />
            </FieldLabel>
            <FieldLabel label="Carbs (g)">
              <Input type="number" value={newDietCarbs} onChange={(e) => setNewDietCarbs(e.target.value)} />
            </FieldLabel>
            <FieldLabel label="Fat (g)">
              <Input type="number" value={newDietFat} onChange={(e) => setNewDietFat(e.target.value)} />
            </FieldLabel>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setCreateDietOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Protocol</Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
