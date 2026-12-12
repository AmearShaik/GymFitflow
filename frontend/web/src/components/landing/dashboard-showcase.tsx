"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { OWNER_REVENUE_SERIES, MOCK_MEMBERS } from "@/mock-data/gym-data";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { Users, TrendingUp, Activity, CreditCard } from "lucide-react";

const SHOWCASE_TENANTS = [
  {
    id: "all",
    label: "All Partner Gyms (SaaS)",
    title: "FitFlow Multi-Gym Cloud • All Partner Clubs (Illustrative Preview)",
    kpis: [
      { label: "Total Active Members", value: "14,280", delta: "212+ Partner Gyms", icon: Users },
      { label: "Platform Monthly Flow", value: "₹48,60,000", delta: "+16.4% QoQ", icon: CreditCard },
      { label: "Live Floor Check-Ins", value: "3,410", delta: "1,240 inside now", icon: Activity },
      { label: "Avg Renewal Rate", value: "93.8%", delta: "Simulated SaaS KPI", icon: TrendingUp },
    ],
  },
  {
    id: "vajra",
    label: "Vajra Fitness (Bengaluru)",
    title: "FitFlow Owner Console • Vajra Fitness Club (Sample Gym)",
    kpis: [
      { label: "Active Members", value: "1,840", delta: "+8.4%", icon: Users },
      { label: "Monthly Revenue", value: "₹8,45,000", delta: "+11.2%", icon: CreditCard },
      { label: "Today's Check-Ins", value: "342", delta: "84 inside", icon: Activity },
      { label: "Renewal Rate", value: "94.1%", delta: "Simulated KPI", icon: TrendingUp },
    ],
  },
  {
    id: "prana",
    label: "Prana Wellness (Mumbai)",
    title: "FitFlow Owner Console • Prana Wellness Studio (Sample Gym)",
    kpis: [
      { label: "Active Members", value: "920", delta: "+10.6%", icon: Users },
      { label: "Monthly Revenue", value: "₹4,80,000", delta: "+9.5%", icon: CreditCard },
      { label: "Today's Check-Ins", value: "186", delta: "48 inside", icon: Activity },
      { label: "Renewal Rate", value: "95.2%", delta: "Simulated KPI", icon: TrendingUp },
    ],
  },
  {
    id: "shakti",
    label: "Shakti Chain (Gurugram)",
    title: "FitFlow Owner Console • Shakti Strength Collective (Sample Chain)",
    kpis: [
      { label: "Active Members", value: "7,450", delta: "+18.1%", icon: Users },
      { label: "Monthly Revenue", value: "₹22,40,000", delta: "+14.8%", icon: CreditCard },
      { label: "Today's Check-Ins", value: "1,480", delta: "612 inside", icon: Activity },
      { label: "Renewal Rate", value: "92.9%", delta: "Simulated KPI", icon: TrendingUp },
    ],
  },
];

export function DashboardShowcase() {
  const [selectedTenantId, setSelectedTenantId] = useState<string>("all");
  const activeTenant =
    SHOWCASE_TENANTS.find((t) => t.id === selectedTenantId) ?? SHOWCASE_TENANTS[0];

  return (
    <div className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 sm:p-6 shadow-2xl">
      {/* Window chrome + Multi-Gym Tenant Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4 mb-5">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-[#F06464]/80" />
          <span className="h-3 w-3 rounded-full bg-[#F5B942]/80" />
          <span className="h-3 w-3 rounded-full bg-[#39C977]/80" />
          <span className="ml-2 text-xs font-medium text-[var(--text-secondary)]">
            {activeTenant.title}
          </span>
        </div>
        <Badge variant="lime">Multi-Tenant Live Mockup</Badge>
      </div>

      {/* Tenant preview pills */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mr-1">
          Preview Gym Workspace:
        </span>
        {SHOWCASE_TENANTS.map((tenant) => (
          <button
            key={tenant.id}
            type="button"
            onClick={() => setSelectedTenantId(tenant.id)}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer border",
              tenant.id === activeTenant.id
                ? "bg-[#B7F34A] text-[#0B0F0E] border-[#B7F34A]"
                : "bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-main)]"
            )}
          >
            {tenant.label}
          </button>
        ))}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-6">
        {activeTenant.kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">{kpi.label}</span>
                <Icon className="h-4 w-4 text-[#B7F34A]" />
              </div>
              <p className="mt-2 text-xl font-bold text-[var(--text-main)]">{kpi.value}</p>
              <p className="mt-1 text-xs font-medium text-[#39C977]">{kpi.delta}</p>
            </div>
          );
        })}
      </div>

      {/* Chart + Member Preview */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-sm font-semibold text-[var(--text-main)]">
                Revenue vs. Operating Expense
              </h4>
              <p className="text-xs text-[var(--text-secondary)]">6-month illustrative trend</p>
            </div>
            <Badge variant="success">Growing</Badge>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={OWNER_REVENUE_SERIES}>
                <defs>
                  <linearGradient id="showcaseRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B7F34A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#B7F34A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#29352E" vertical={false} />
                <XAxis dataKey="month" stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#A6B0A8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#17201C",
                    borderColor: "#29352E",
                    borderRadius: "12px",
                    color: "#F8FAF7",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B7F34A"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#showcaseRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
          <h4 className="text-sm font-semibold text-[var(--text-main)] mb-3">
            Recent Member Check-Ins
          </h4>
          <div className="space-y-2.5">
            {MOCK_MEMBERS.slice(0, 4).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#0B0F0E]"
                    style={{ backgroundColor: m.avatarColor }}
                  >
                    {m.name.split(" ").map((p) => p[0]).join("")}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-main)]">{m.name}</p>
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">
                      {m.planName} • {m.lastCheckIn}
                    </p>
                  </div>
                </div>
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
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

