"use client";

import React, { useState } from "react";
import {
  QrCode,
  Dumbbell,
  Activity,
  CreditCard,
  Home,
  Flame,
  Droplets,
  CalendarDays,
  CheckCircle2,
  UserCheck,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type MemberTab = "home" | "card" | "qr" | "workout" | "progress";

export function MobileShowcase() {
  const [appMode, setAppMode] = useState<"member" | "trainer">("member");
  const [memberTab, setMemberTab] = useState<MemberTab>("home");

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setAppMode("member")}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold transition-all cursor-pointer",
            appMode === "member"
              ? "bg-[#B7F34A] text-[#0B0F0E] shadow-lg shadow-[#B7F34A]/20"
              : "border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
          )}
        >
          Member Flutter App
        </button>
        <button
          type="button"
          onClick={() => setAppMode("trainer")}
          className={cn(
            "rounded-full px-5 py-2 text-sm font-semibold transition-all cursor-pointer",
            appMode === "trainer"
              ? "bg-[#B7F34A] text-[#0B0F0E] shadow-lg shadow-[#B7F34A]/20"
              : "border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
          )}
        >
          Trainer Flutter App
        </button>
      </div>

      {appMode === "member" ? (
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Screen selector */}
          <div className="lg:col-span-5 space-y-3">
            {[
              { id: "home" as const, title: "Home Dashboard", desc: "Today's workout, calorie & water targets, live occupancy & streak.", icon: Home },
              { id: "card" as const, title: "Digital Membership Card", desc: "Active tier status, renewal countdown, and multi-branch access badge.", icon: CreditCard },
              { id: "qr" as const, title: "Dynamic QR Entry", desc: "Rotating check-in code ready for reception & turnstile scanners.", icon: QrCode },
              { id: "workout" as const, title: "Guided Workout Screen", desc: "Interactive sets, reps, rest timer, and completion progress.", icon: Dumbbell },
              { id: "progress" as const, title: "Body & Strength Progress", desc: "Weight trend, attendance consistency, and personal records.", icon: Activity },
            ].map((screen) => {
              const Icon = screen.icon;
              const active = memberTab === screen.id;
              return (
                <button
                  key={screen.id}
                  type="button"
                  onClick={() => setMemberTab(screen.id)}
                  className={cn(
                    "w-full flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    active
                      ? "border-[#B7F34A]/60 bg-[#B7F34A]/10"
                      : "border-[var(--border-color)] bg-[var(--bg-card)] hover:border-[#B7F34A]/30"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      active ? "bg-[#B7F34A] text-[#0B0F0E]" : "bg-[var(--bg-elevated)] text-[var(--accent-text)]"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">{screen.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">{screen.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Phone mockups */}
          <div className="lg:col-span-7 flex flex-col sm:flex-row items-center justify-center gap-6">
            {/* Active interactive phone */}
            <div className="w-[295px] rounded-[2.6rem] border-[6px] border-[#29352E] bg-[#0B0F0E] p-3.5 shadow-2xl shadow-black/60">
              <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-[#17201C]" />
              <div className="min-h-[490px] rounded-[1.8rem] bg-[#111816] p-4 flex flex-col justify-between text-[#F8FAF7]">
                {memberTab === "home" && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-[#A6B0A8]">Namaste,</p>
                        <p className="text-base font-bold">Aarav Mehta</p>
                      </div>
                      <div className="h-9 w-9 rounded-full bg-[#B7F34A] text-[#0B0F0E] flex items-center justify-center text-xs font-bold">
                        AM
                      </div>
                    </div>
                    <div className="rounded-2xl bg-gradient-to-br from-[#17201C] to-[#1E2B24] border border-[#29352E] p-3.5">
                      <div className="flex items-center justify-between">
                        <Badge variant="lime">All-Access Elite</Badge>
                        <span className="text-[11px] text-[#39C977] font-medium">14d streak</span>
                      </div>
                      <p className="mt-2.5 text-sm font-semibold">Upper Hypertrophy • Day 3</p>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[#29352E]">
                        <div className="h-1.5 w-3/4 rounded-full bg-[#B7F34A]" />
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#A6B0A8]">4 of 6 exercises logged</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                        <Flame className="h-4 w-4 text-[#B7F34A]" />
                        <p className="mt-1.5 text-base font-bold">1,840</p>
                        <p className="text-[10px] text-[#A6B0A8]">kcal / 2,400 goal</p>
                      </div>
                      <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                        <Droplets className="h-4 w-4 text-[#65A8FF]" />
                        <p className="mt-1.5 text-base font-bold">2.2 L</p>
                        <p className="text-[10px] text-[#A6B0A8]">Water / 3.0 L</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold">Partner Gym Occupancy</p>
                        <p className="text-[11px] text-[#A6B0A8]">Any FitFlow Club • Comfortable</p>
                      </div>
                      <span className="text-sm font-bold text-[#B7F34A]">47%</span>
                    </div>
                  </div>
                )}

                {memberTab === "card" && (
                  <div className="space-y-4">
                    <p className="text-sm font-bold">Digital Membership Card</p>
                    <div className="rounded-2xl bg-gradient-to-br from-[#B7F34A] via-[#9EE83B] to-[#6BB522] p-4 text-[#0B0F0E] shadow-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider">FitFlow Pass</span>
                        <span className="rounded-full bg-[#0B0F0E] px-2 py-0.5 text-[10px] font-semibold text-[#B7F34A]">
                          ACTIVE
                        </span>
                      </div>
                      <p className="mt-5 text-lg font-extrabold">Aarav Mehta</p>
                      <p className="text-xs font-medium opacity-80">ID: FF-1042 • All-Access Elite</p>
                      <div className="mt-4 flex items-center justify-between border-t border-[#0B0F0E]/15 pt-2.5 text-[11px] font-semibold">
                        <span>Any Partner Gym Pass</span>
                        <span>Valid thru Jan 2027</span>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#A6B0A8]">Total Visits</span>
                        <span className="font-semibold">128 check-ins</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#A6B0A8]">Assigned Coach</span>
                        <span className="font-semibold">Meera Sharma</span>
                      </div>
                    </div>
                  </div>
                )}

                {memberTab === "qr" && (
                  <div className="flex flex-col items-center justify-center text-center space-y-4 py-4">
                    <Badge variant="lime">Dynamic Entry Token (Demo)</Badge>
                    <div className="rounded-2xl bg-white p-4 shadow-xl">
                      <QrCode className="h-36 w-36 text-[#0B0F0E]" strokeWidth={1.6} />
                    </div>
                    <div>
                      <p className="text-sm font-bold">Aarav Mehta • FF-1042</p>
                      <p className="text-xs text-[#A6B0A8] mt-1">
                        Hold near turnstile or reception desk scanner
                      </p>
                    </div>
                  </div>
                )}

                {memberTab === "workout" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold">Push & Strength Day</p>
                      <Badge variant="success">42 min</Badge>
                    </div>
                    {[
                      { name: "Incline Dumbbell Press", meta: "4 sets × 10 reps • 30 kg", done: true },
                      { name: "Overhead Barbell Press", meta: "3 sets × 8 reps • 50 kg", done: true },
                      { name: "Weighted Dips", meta: "3 sets × 12 reps • +10 kg", done: false },
                      { name: "Cable Lateral Raise", meta: "3 sets × 15 reps • 12 kg", done: false },
                    ].map((ex) => (
                      <div
                        key={ex.name}
                        className="flex items-center justify-between rounded-xl border border-[#29352E] bg-[#17201C] p-3"
                      >
                        <div>
                          <p className="text-xs font-semibold">{ex.name}</p>
                          <p className="text-[11px] text-[#A6B0A8]">{ex.meta}</p>
                        </div>
                        <CheckCircle2
                          className={cn("h-4 w-4", ex.done ? "text-[#B7F34A]" : "text-[#29352E]")}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {memberTab === "progress" && (
                  <div className="space-y-3.5">
                    <p className="text-sm font-bold">Fitness Progress</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                        <p className="text-[10px] text-[#A6B0A8]">Weight</p>
                        <p className="text-base font-bold mt-1">78.4 kg</p>
                        <p className="text-[10px] text-[#39C977]">-1.8 kg (30d)</p>
                      </div>
                      <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                        <p className="text-[10px] text-[#A6B0A8]">Body Fat</p>
                        <p className="text-base font-bold mt-1">14.2%</p>
                        <p className="text-[10px] text-[#39C977]">-1.1% (30d)</p>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                      <p className="text-xs font-semibold mb-2">Weekly Attendance</p>
                      <div className="flex items-end justify-between h-24 gap-1.5 pt-2">
                        {[65, 85, 45, 95, 75, 90, 60].map((h, i) => (
                          <div key={i} className="flex-1 flex flex-col items-center gap-1">
                            <div
                              className="w-full rounded-t-md bg-[#B7F34A]"
                              style={{ height: `${h}%` }}
                            />
                            <span className="text-[9px] text-[#A6B0A8]">
                              {["M", "T", "W", "T", "F", "S", "S"][i]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Nav */}
                <div className="mt-4 grid grid-cols-5 rounded-2xl bg-[#17201C] border border-[#29352E] p-1.5">
                  {(
                    [
                      ["home", Home],
                      ["card", CreditCard],
                      ["qr", QrCode],
                      ["workout", Dumbbell],
                      ["progress", Activity],
                    ] as const
                  ).map(([id, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMemberTab(id)}
                      className={cn(
                        "flex items-center justify-center rounded-xl py-2 transition-colors cursor-pointer",
                        memberTab === id ? "bg-[#B7F34A] text-[#0B0F0E]" : "text-[#A6B0A8]"
                      )}
                      aria-label={`Preview ${id} screen`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <Badge variant="lime">Coach & Personal Trainer Suite</Badge>
            <h3 className="text-2xl font-bold text-[var(--text-main)]">
              Built for trainers on the gym floor.
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Manage assigned clients, start and complete PT sessions, author custom workouts
              and macro diet plans, and monitor monthly coaching commissions—all in one dark-first
              Flutter coaching companion.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {[
                { icon: CalendarDays, label: "Live PT Schedule & Session Timer" },
                { icon: Dumbbell, label: "Workout & Exercise Library Builder" },
                { icon: UserCheck, label: "Client Verification & Progress Logs" },
                { icon: TrendingUp, label: "Commission & Payout Tracking" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3"
                  >
                    <Icon className="h-4 w-4 text-[#B7F34A] shrink-0" />
                    <span className="text-xs font-medium text-[var(--text-main)]">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-[295px] rounded-[2.6rem] border-[6px] border-[#29352E] bg-[#0B0F0E] p-3.5 shadow-2xl">
              <div className="mx-auto mb-3 h-4 w-24 rounded-full bg-[#17201C]" />
              <div className="rounded-[1.8rem] bg-[#111816] p-4 space-y-3.5 text-[#F8FAF7]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-[#A6B0A8]">Coach Workspace</p>
                    <p className="text-base font-bold">Coach Meera Sharma</p>
                  </div>
                  <Badge variant="success">Available</Badge>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                    <p className="text-[10px] text-[#A6B0A8]">Today&apos;s PT</p>
                    <p className="text-lg font-bold text-[#B7F34A]">6 Sessions</p>
                  </div>
                  <div className="rounded-xl bg-[#17201C] border border-[#29352E] p-3">
                    <p className="text-[10px] text-[#A6B0A8]">Est. Commission</p>
                    <p className="text-lg font-bold">₹42,000</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#A6B0A8]">UPCOMING APPOINTMENTS</p>
                  {[
                    { client: "Aarav Mehta", time: "10:00 AM • Strength", active: true },
                    { client: "Kabir Singhania", time: "11:30 AM • Mobility", active: false },
                    { client: "Priya Iyer", time: "02:00 PM • Check-in", active: false },
                  ].map((s) => (
                    <div
                      key={s.client}
                      className="flex items-center justify-between rounded-xl border border-[#29352E] bg-[#17201C] p-3"
                    >
                      <div>
                        <p className="text-xs font-semibold">{s.client}</p>
                        <p className="text-[10px] text-[#A6B0A8]">{s.time}</p>
                      </div>
                      <span
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-[10px] font-bold",
                          s.active ? "bg-[#B7F34A] text-[#0B0F0E]" : "bg-[#29352E] text-[#F8FAF7]"
                        )}
                      >
                        {s.active ? "Start" : "View"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

