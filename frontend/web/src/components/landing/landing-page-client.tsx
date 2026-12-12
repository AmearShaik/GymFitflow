"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Users,
  CreditCard,
  Activity,
  QrCode,
  ShieldCheck,
  Wallet,
  UserRound,
  Dumbbell,
  Apple,
  TrendingUp,
  UserCheck,
  CalendarDays,
  Bell,
  ChartNoAxesCombined,
  GitBranch,
  Check,
  ChevronDown,
  Sparkles,
  PlayCircle,
  Quote,
} from "lucide-react";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { PublicFooter } from "@/components/navigation/public-footer";
import { DashboardShowcase } from "@/components/landing/dashboard-showcase";
import { MobileShowcase } from "@/components/landing/mobile-showcase";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { SAAS_PLANS } from "@/mock-data/platform-data";
import { cn, formatCurrency } from "@/lib/utils";

const FEATURES_LIST = [
  { title: "Smart Gym Management", desc: "Centralize operations, branch capacity, and daily workflows in one console.", icon: Building2 },
  { title: "Member Management", desc: "Full member profiles, status tracking, attendance history, and notes.", icon: Users },
  { title: "Membership Plans", desc: "Flexible tiers, freezes, upgrades, and automated renewal tracking.", icon: CreditCard },
  { title: "Real-Time Attendance", desc: "Live floor occupancy, peak-hour analytics, and check-in logs.", icon: Activity },
  { title: "QR-Based Entry", desc: "Fast dynamic mobile QR passes verified at reception or turnstiles.", icon: QrCode },
  { title: "Automatic Gate Integration", desc: "Hardware-ready gate pass workflows and access status controls.", icon: ShieldCheck },
  { title: "Payment Management", desc: "Collect dues, generate invoice previews, and monitor pending balances.", icon: Wallet },
  { title: "Trainer Management", desc: "Manage trainer rosters, schedules, assigned clients, and commissions.", icon: UserRound },
  { title: "Workout Planning", desc: "Reusable exercise library and structured multi-week workout builders.", icon: Dumbbell },
  { title: "Diet and Nutrition", desc: "Macro-balanced meal templates, calorie goals, and hydration tracking.", icon: Apple },
  { title: "Fitness Progress Tracking", desc: "Body composition trends, personal bests, and visual check-ins.", icon: TrendingUp },
  { title: "Personal Training", desc: "PT package tracking, session scheduling, and completion workflows.", icon: UserCheck },
  { title: "Group Classes", desc: "Studio calendars, capacity caps, and instant member class booking.", icon: CalendarDays },
  { title: "Automated Notifications", desc: "Renewal alerts, class reminders, and milestone nudges.", icon: Bell },
  { title: "Financial Reports", desc: "Daily cash closings, P&L overviews, and exportable statements.", icon: ChartNoAxesCombined },
  { title: "Multi-Branch Management", desc: "Compare occupancy, revenue, and teams across every club location.", icon: GitBranch },
];

const FAQS = [
  {
    q: "What is FitFlow?",
    a: "FitFlow is a complete multi-gym management SaaS and connected fitness ecosystem combining web dashboards for super admins, gym owners, and reception staff with Flutter mobile apps for members and trainers.",
  },
  {
    q: "Can multiple gym branches be managed?",
    a: "Yes. Owners can switch between individual locations or view consolidated occupancy, revenue, staff, and member metrics across all branches from one workspace.",
  },
  {
    q: "Does FitFlow support QR attendance?",
    a: "Yes. Members carry a dynamic QR code in the FitFlow mobile app, and reception or gate scanners can validate check-ins and check-outs instantly (simulated in this frontend preview).",
  },
  {
    q: "Can members use a mobile application?",
    a: "Yes. The FitFlow Member Flutter app provides a digital membership card, QR entry pass, workout & diet tracking, class bookings, progress charts, and invoice history.",
  },
  {
    q: "Can gym owners create custom plans?",
    a: "Yes. Owners can organize plans into categories, customize duration, pricing, and included benefits, and handle renewals, upgrades, or freezes effortlessly.",
  },
  {
    q: "Does FitFlow support automatic gate access?",
    a: "FitFlow includes turnstile and automatic gate access status controls and API-ready access events so clubs can integrate smart entry hardware.",
  },
  {
    q: "Can trainers manage workout plans?",
    a: "Yes. Trainers have both web tools and a dedicated Trainer Flutter app to assign exercise routines, build macro diet plans, and track client sessions.",
  },
  {
    q: "How can a gym get started?",
    a: "Click Get Started or sign into any role workspace (Owner, Reception Desk, Trainer, Member, or Super Admin) via /login using Mobile +91 OTP, Email, or Google Preview.",
  },
];

const PLACEHOLDER_TESTIMONIALS = [
  {
    quote: "Placeholder Testimonial: Switching all three branches onto a unified owner and reception workflow cut front-desk check-in friction dramatically.",
    name: "Sample Studio Director",
    role: "Illustrative Multi-Branch Operator",
  },
  {
    quote: "Placeholder Testimonial: Our trainers finally have workout programming, PT schedules, and commission summaries in one clean mobile workflow.",
    name: "Sample Head Coach",
    role: "Illustrative Performance Club",
  },
  {
    quote: "Placeholder Testimonial: Members love having their digital card, live club occupancy, and daily macro targets in one sleek dark app.",
    name: "Sample Club Founder",
    role: "Illustrative Boutique Fitness Brand",
  },
];

const HERO_GYM_TELEMETRY = [
  {
    id: "all",
    label: "All Partner Gyms",
    title: "FitFlow Multi-Gym Cloud • Live Platform Telemetry",
    subtitle: "212+ Partner Gyms (Illustrative) • Multi-Branch & Multi-City • INR (₹)",
    members: "14,280",
    membersDelta: "Across all gyms",
    liveFloor: "1,240 Inside",
    flow: "₹48.6L",
  },
  {
    id: "vajra",
    label: "Vajra Fitness",
    title: "Vajra Fitness Club • Bengaluru (Sample Tenant)",
    subtitle: "Indiranagar (84/180) • Koramangala (52/140) • INR (₹)",
    members: "1,840",
    membersDelta: "+14% QoQ demo",
    liveFloor: "136 Inside",
    flow: "₹8.45L",
  },
  {
    id: "prana",
    label: "Prana Studio",
    title: "Prana Wellness Studio • Mumbai (Sample Tenant)",
    subtitle: "Bandra West (48/100) • Powai Hub (39/90) • INR (₹)",
    members: "920",
    membersDelta: "+11% QoQ demo",
    liveFloor: "87 Inside",
    flow: "₹4.80L",
  },
  {
    id: "shakti",
    label: "Shakti Chain",
    title: "Shakti Strength Collective • NCR (Sample Tenant)",
    subtitle: "12 Branches Active • Enterprise Multi-City • INR (₹)",
    members: "7,450",
    membersDelta: "+18% QoQ demo",
    liveFloor: "612 Inside",
    flow: "₹22.4L",
  },
];

export function LandingPageClient() {
  const [yearlyBilling, setYearlyBilling] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("plan-growth");
  const [selectedHeroGymId, setSelectedHeroGymId] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const activeHeroGym =
    HERO_GYM_TELEMETRY.find((gym) => gym.id === selectedHeroGymId) ?? HERO_GYM_TELEMETRY[0];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <PublicNavbar />

      <main className="flex-1">
        {/* HERO SECTION — Full-Screen Transparent-Blended Editorial Canvas */}
        <section className="relative overflow-hidden border-b border-[var(--border-color)] min-h-[calc(100vh-4rem)] flex items-center">
          {/* Full-screen background gym imagery with boosted brightness and smooth left-edge transparency */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden select-none"
          >
            <div
              className="absolute inset-0"
              style={{
                maskImage: "linear-gradient(to right, transparent 10%, rgba(0,0,0,0.45) 34%, black 55%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 10%, rgba(0,0,0,0.45) 34%, black 55%)",
              }}
            >
              <Image
                src="/images/hero-gym.jpg"
                alt=""
                fill
                priority
                sizes="100vw"
                className="object-cover object-[72%_20%] brightness-125 contrast-110 saturate-110 opacity-95 dark:brightness-110 dark:contrast-105 dark:opacity-85 scale-[1.01]"
              />
            </div>
            {/* Clean left-only readability gradient (no milky haze over athletes) */}
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg-primary)] from-[24%] via-[var(--bg-primary)]/75 via-[44%] to-transparent" />
            {/* Subtle bottom edge blend only */}
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[var(--bg-primary)]/85 to-transparent" />
            {/* Subtle brand lime ambient glow */}
            <div className="absolute -top-28 right-1/4 h-[360px] w-[480px] rounded-full bg-[#B7F34A]/15 blur-[110px]" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="grid items-end gap-10 lg:grid-cols-12">
              {/* Left Column — High-Contrast Hero Copy & Role Portals */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-6 space-y-5 self-center"
              >
                <Badge variant="lime" className="px-3 py-1 backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  Your Gym. Your Fitness. Your Flow.
                </Badge>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.08] text-[var(--text-main)]">
                  Transform Your Gym Into a{" "}
                  <span className="text-[var(--accent-text)]">Smarter Fitness Experience.</span>
                </h1>

                <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
                  Manage memberships, track attendance, grow your gym business, and empower every
                  member with one powerful fitness platform.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link href="/register">
                    <Button size="lg">
                      Start Your Journey
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="#features">
                    <Button
                      variant="outline"
                      size="lg"
                      className="bg-[var(--bg-card)]/75 backdrop-blur-md"
                    >
                      <PlayCircle className="h-4 w-4 text-[var(--accent-text)]" />
                      Explore Features
                    </Button>
                  </Link>
                </div>

                {/* Quick workspace shortcuts */}
                <div className="pt-4 border-t border-[var(--border-color)]/80">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                    Sign in to role-authorized workspaces
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link href="/login?portal=gym_owner">
                      <Button variant="secondary" size="sm" className="bg-[var(--bg-card)]/85 backdrop-blur-md">
                        Gym Owner Portal
                      </Button>
                    </Link>
                    <Link href="/login?portal=reception">
                      <Button variant="secondary" size="sm" className="bg-[var(--bg-card)]/85 backdrop-blur-md">
                        Reception Desk
                      </Button>
                    </Link>
                    <Link href="/login?portal=trainer">
                      <Button variant="secondary" size="sm" className="bg-[var(--bg-card)]/85 backdrop-blur-md">
                        Trainer Portal
                      </Button>
                    </Link>
                    <Link href="/login?portal=member">
                      <Button variant="secondary" size="sm" className="bg-[var(--bg-card)]/85 backdrop-blur-md">
                        Member Portal
                      </Button>
                    </Link>
                    <Link href="/login?portal=super_admin">
                      <Button variant="secondary" size="sm" className="bg-[var(--bg-card)]/85 backdrop-blur-md">
                        Super Admin SaaS
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>

              {/* Right Column — Streamlined Bottom-Anchored Glass Telemetry HUD (leaves upper/mid athlete photo completely clear) */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
                className="lg:col-span-6 flex flex-col justify-end lg:pt-44 gap-3"
              >
                {/* Compact Multi-Gym Glass Telemetry Dock */}
                <div className="rounded-2xl border border-[var(--border-color)]/80 bg-[var(--bg-card)]/82 backdrop-blur-xl p-4 shadow-2xl space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#39C977] animate-pulse shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-[var(--text-main)]">
                          {activeHeroGym.title}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)]">
                          {activeHeroGym.subtitle}
                        </p>
                      </div>
                    </div>
                    <Badge variant="lime">All Gyms SaaS</Badge>
                  </div>

                  {/* Interactive Partner Gym Switcher */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {HERO_GYM_TELEMETRY.map((gym) => {
                      const active = gym.id === activeHeroGym.id;
                      return (
                        <button
                          key={gym.id}
                          type="button"
                          onClick={() => setSelectedHeroGymId(gym.id)}
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-semibold transition-all cursor-pointer border",
                            active
                              ? "bg-[#B7F34A] text-[#0B0F0E] border-[#B7F34A] shadow-sm"
                              : "bg-[var(--bg-secondary)]/80 text-[var(--text-secondary)] border-[var(--border-color)] hover:text-[var(--text-main)]"
                          )}
                        >
                          {gym.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Mini visual occupancy & revenue bar */}
                  <div className="grid grid-cols-3 gap-2.5 pt-0.5">
                    <div className="rounded-xl border border-[var(--border-color)]/70 bg-[var(--bg-secondary)]/75 px-3 py-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                          Active Members
                        </span>
                        <Users className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                      </div>
                      <p className="mt-0.5 text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                        {activeHeroGym.members}
                      </p>
                      <span className="text-[10px] text-[var(--status-success)] font-medium">
                        {activeHeroGym.membersDelta}
                      </span>
                    </div>

                    <div className="rounded-xl border border-[var(--border-color)]/70 bg-[var(--bg-secondary)]/75 px-3 py-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                          Live Floor
                        </span>
                        <QrCode className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                      </div>
                      <p className="mt-0.5 text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                        {activeHeroGym.liveFloor}
                      </p>
                      <span className="text-[10px] text-[var(--accent-text)] font-medium">
                        QR + Gate Sync
                      </span>
                    </div>

                    <div className="rounded-xl border border-[var(--border-color)]/70 bg-[var(--bg-secondary)]/75 px-3 py-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                          Monthly Flow
                        </span>
                        <TrendingUp className="h-3.5 w-3.5 text-[var(--status-success)]" />
                      </div>
                      <p className="mt-0.5 text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                        {activeHeroGym.flow}
                      </p>
                      <span className="text-[10px] text-[var(--text-secondary)]">
                        UPI & GST Ready
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* TRUST & ILLUSTRATIVE STATISTICS */}
        <section className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/60">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                Platform Capabilities & Illustrative Benchmarks
              </p>
              <Badge variant="default">Illustrative Demo Metrics</Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Smarter Gym Management",
                  stat: "5 Portals",
                  desc: "Landing, Super Admin, Owner, Reception & Mobile apps in sync.",
                },
                {
                  title: "Real-Time Attendance",
                  stat: "< 2 sec",
                  desc: "Target QR check-in flow with live club capacity indicators.",
                },
                {
                  title: "Connected Fitness Experience",
                  stat: "48 Screens",
                  desc: "Combined Member & Trainer Flutter screens for workouts & diet.",
                },
                {
                  title: "Multiple Gym Branches",
                  stat: "Multi-Site",
                  desc: "Unified branch comparison for revenue, staff, and occupancy.",
                },
              ].map((item) => (
                <Card key={item.title} className="p-5 bg-[var(--bg-card)]">
                  <p className="text-2xl font-extrabold text-[#B7F34A]">{item.stat}</p>
                  <h3 className="mt-1.5 text-sm font-semibold text-[var(--text-main)]">{item.title}</h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">{item.desc}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Badge variant="lime">Complete Ecosystem</Badge>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-main)]">
              Every module a modern fitness business relies on.
            </h2>
            <p className="mt-3 text-base text-[var(--text-secondary)]">
              Designed from the ground up so operations, billing, coaching, and member engagement
              feel effortless across every branch.
            </p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES_LIST.map((feat) => {
              const Icon = feat.icon;
              return (
                <Card
                  key={feat.title}
                  className="group p-5 hover:border-[#B7F34A]/50 hover:-translate-y-0.5 transition-all duration-200"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7F34A]/12 text-[var(--accent-text)] group-hover:bg-[#B7F34A] group-hover:text-[#0B0F0E] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[var(--text-main)]">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {feat.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* PLATFORM SHOWCASE */}
        <section id="solutions" className="border-y border-[var(--border-color)] bg-[var(--bg-secondary)]/50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <Badge variant="lime">Interactive Console Preview</Badge>
                <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
                  Command your entire gym floor with clarity.
                </h2>
              </div>
              <Link href="/login?portal=gym_owner">
                <Button variant="outline">
                  Open Full Owner Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            <DashboardShowcase />
          </div>
        </section>

        {/* FOR EVERY USER SECTION */}
        <section id="owners" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <Badge variant="lime">Tailored Role Experiences</Badge>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
              Built for every role inside your fitness club.
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Gym Owners */}
            <Card className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src="/images/gym-interior.jpg"
                  alt="Modern luxury commercial gym interior"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0E]/80 via-[#0B0F0E]/15 to-transparent" />
                <div className="absolute bottom-4 left-5">
                  <Badge variant="lime" className="bg-[#0B0F0E]/85 text-[#B7F34A] border-[#B7F34A]/45 backdrop-blur-md">
                    For Gym Owners
                  </Badge>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-main)]">
                    Take control of your entire gym business.
                  </h3>
                  <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                    {["Member management", "Revenue analytics", "Membership renewals", "Branch management", "Staff management"].map((i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/login?portal=gym_owner">
                  <Button variant="outline" size="sm">
                    Launch Owner Portal <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Receptionists */}
            <Card className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src="/images/group-fitness.jpg"
                  alt="Energetic boutique group fitness studio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[50%_15%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0E]/80 via-[#0B0F0E]/15 to-transparent" />
                <div className="absolute bottom-4 left-5">
                  <Badge variant="lime" className="bg-[#0B0F0E]/85 text-[#B7F34A] border-[#B7F34A]/45 backdrop-blur-md">
                    For Receptionists
                  </Badge>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-main)]">
                    Make every member visit smooth and simple.
                  </h3>
                  <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                    {["Fast registration", "QR scanning", "Payments", "Renewals", "Attendance"].map((i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link href="/login?portal=reception">
                  <Button variant="outline" size="sm">
                    Launch Reception Desk <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Trainers */}
            <Card className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src="/images/personal-trainer.jpg"
                  alt="Personal trainer coaching an athlete with a tablet"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[50%_10%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0E]/80 via-[#0B0F0E]/15 to-transparent" />
                <div className="absolute bottom-4 left-5">
                  <Badge variant="lime" className="bg-[#0B0F0E]/85 text-[#B7F34A] border-[#B7F34A]/45 backdrop-blur-md">
                    For Trainers
                  </Badge>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-main)]">
                    Help every member achieve more.
                  </h3>
                  <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                    {["Workout plans", "Diet plans", "Client progress", "PT sessions", "Trainer schedules"].map((i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href="/login?portal=trainer">
                    <Button variant="outline" size="sm">
                      Launch Trainer Portal <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="#mobile-apps">
                    <Button variant="ghost" size="sm">Mobile Preview</Button>
                  </Link>
                </div>
              </div>
            </Card>

            {/* Members */}
            <Card id="members" className="overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src="/images/hero-gym.jpg"
                  alt="Athletes training in modern fitness club"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-[50%_12%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F0E]/80 via-[#0B0F0E]/15 to-transparent" />
                <div className="absolute bottom-4 left-5">
                  <Badge variant="lime" className="bg-[#0B0F0E]/85 text-[#B7F34A] border-[#B7F34A]/45 backdrop-blur-md">
                    For Members
                  </Badge>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[var(--text-main)]">
                    Your complete fitness journey in one app.
                  </h3>
                  <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)]">
                    {["Digital membership card", "QR entry", "Workout plans", "Diet tracking", "Fitness progress"].map((i) => (
                      <li key={i} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#B7F34A]" />
                        <span>{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href="/login?portal=member">
                    <Button variant="outline" size="sm">
                      Launch Member Portal <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link href="#mobile-apps">
                    <Button variant="ghost" size="sm">Mobile Preview</Button>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </section>

        {/* MOBILE APP SHOWCASE */}
        <section id="mobile-apps" className="border-y border-[var(--border-color)] bg-[var(--bg-secondary)]/50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="lime">Flutter Mobile Experiences</Badge>
              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
                Pocket-sized power for members and coaches.
              </h2>
              <p className="mt-2.5 text-sm text-[var(--text-secondary)]">
                Switch between screens below to explore the Member & Trainer Flutter app workflows.
              </p>
            </div>
            <MobileShowcase />
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <Badge variant="lime">Onboarding Flow</Badge>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
              Up and running in four clear steps.
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Register Your Gym", desc: "Create your brand workspace and configure branches and opening hours." },
              { step: "02", title: "Set Up Membership Plans", desc: "Define categories, pricing tiers, PT bundles, and class passes." },
              { step: "03", title: "Connect Your Team and Members", desc: "Invite reception staff, coaches, and members onto web and mobile." },
              { step: "04", title: "Manage Everything With FitFlow", desc: "Track live occupancy, renewals, workouts, and revenue effortlessly." },
            ].map((item) => (
              <Card key={item.step} className="p-6 relative overflow-hidden">
                <span className="text-4xl font-extrabold text-[#B7F34A]/20">{item.step}</span>
                <h3 className="mt-3 text-base font-bold text-[var(--text-main)]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* PRICING SECTION */}
        <section id="pricing" className="border-y border-[var(--border-color)] bg-[var(--bg-secondary)]/50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <Badge variant="lime">Illustrative & Configurable Tiers</Badge>
              <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-[var(--text-main)]">
                Plans built to scale with every club.
              </h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                Prices and tier limits shown below are illustrative demo configurations and can be customized per deployment.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
                <button
                  type="button"
                  onClick={() => setYearlyBilling(false)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    !yearlyBilling ? "bg-[#B7F34A] text-[#0B0F0E]" : "text-[var(--text-secondary)]"
                  )}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setYearlyBilling(true)}
                  className={cn(
                    "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                    yearlyBilling ? "bg-[#B7F34A] text-[#0B0F0E]" : "text-[var(--text-secondary)]"
                  )}
                >
                  Yearly (Illustrative Savings)
                </button>
              </div>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {SAAS_PLANS.map((plan) => {
                const price = yearlyBilling ? plan.yearlyPrice : plan.monthlyPrice;
                const isSelected = selectedPlanId === plan.id;
                return (
                  <Card
                    key={plan.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedPlanId(plan.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedPlanId(plan.id);
                      }
                    }}
                    className={cn(
                      "p-6 flex flex-col justify-between cursor-pointer transition-all duration-200",
                      isSelected
                        ? "border-[#B7F34A] ring-2 ring-[#B7F34A]/50 shadow-xl shadow-[#B7F34A]/10 bg-[var(--bg-card)]"
                        : "hover:border-[#B7F34A]/45"
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-[var(--text-main)]">{plan.name}</h3>
                        {isSelected ? (
                          <Badge variant="lime" className="bg-[#B7F34A] text-[#0B0F0E] border-[#B7F34A]">
                            Selected
                          </Badge>
                        ) : (
                          plan.recommended && <Badge variant="lime">Recommended</Badge>
                        )}
                      </div>
                      <p className="mt-1.5 text-xs text-[var(--text-secondary)] min-h-[2.25rem]">
                        {plan.tagline}
                      </p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-[var(--text-main)]">
                          {formatCurrency(price)}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">/mo (demo)</span>
                      </div>
                      <p className="mt-2 text-xs font-medium text-[var(--accent-text)]">
                        {plan.maxBranches} • {plan.maxMembers}
                      </p>
                      <ul className="mt-5 space-y-2.5 border-t border-[var(--border-color)] pt-4">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                            <Check className="h-3.5 w-3.5 text-[var(--accent-text)] shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/register"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPlanId(plan.id);
                      }}
                      className="mt-6 block"
                    >
                      <Button variant={isSelected ? "primary" : "outline"} className="w-full">
                        {isSelected ? `Get Started • ${plan.name}` : "Get Started"}
                      </Button>
                    </Link>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* PLACEHOLDER TESTIMONIALS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <Badge variant="default">Placeholder Testimonials (UI Layout)</Badge>
              <h2 className="mt-3 text-3xl font-bold text-[var(--text-main)]">
                How clubs experience FitFlow.
              </h2>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {PLACEHOLDER_TESTIMONIALS.map((t, idx) => (
              <Card key={idx} className="p-6 flex flex-col justify-between">
                <div>
                  <Quote className="h-6 w-6 text-[#B7F34A]/60 mb-3" />
                  <p className="text-sm leading-relaxed text-[var(--text-main)]">{t.quote}</p>
                </div>
                <div className="mt-5 border-t border-[var(--border-color)] pt-3">
                  <p className="text-sm font-semibold text-[var(--text-main)]">{t.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{t.role}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* FAQ SECTION */}
        <section className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]/40 py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <Badge variant="lime">FAQ</Badge>
              <h2 className="mt-3 text-3xl font-bold text-[var(--text-main)]">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Card key={item.q} className="overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer hover:bg-[var(--bg-elevated)]/40 transition-colors"
                    >
                      <span className="text-sm font-semibold text-[var(--text-main)]">{item.q}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-[#B7F34A] shrink-0 transition-transform duration-200",
                          isOpen && "rotate-180"
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[var(--border-color)] px-5 py-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.a}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#B7F34A]/30 bg-gradient-to-br from-[#17201C] via-[#111816] to-[#0B0F0E] px-6 py-14 sm:px-12 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-[#B7F34A]/15 blur-[90px]"
            />
            <h2 className="relative text-3xl sm:text-4xl font-extrabold text-[#F8FAF7]">
              Your Gym Deserves a Smarter Way to Grow.
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#A6B0A8]">
              Bring your gym operations, team, and fitness community together with FitFlow.
            </p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/register">
                <Button size="lg">
                  Get Started Today
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="text-[#F8FAF7] border-[#29352E]">
                  Explore Live Dashboards
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}

