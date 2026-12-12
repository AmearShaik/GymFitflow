"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Dumbbell,
  Loader2,
  QrCode,
  Shield,
  Sparkles,
  User,
  UserCheck,
} from "lucide-react";
import { FitFlowLogo } from "@/components/shared/fitflow-logo";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/theme-provider";
import { ApiError, ApiNetworkError, setAuthSession } from "@/lib/api-client";
import { authApi } from "@/lib/fitflow-api";
import { cn } from "@/lib/utils";

type RoleKey = "gym_owner" | "member" | "trainer" | "reception" | "super_admin";

const ROLE_CARDS: Array<{
  key: RoleKey;
  shortLabel: string;
  title: string;
  subtitle: string;
  route: string;
  roleCode: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    key: "gym_owner",
    shortLabel: "Owner",
    title: "Gym Owner Onboarding",
    subtitle: "Launch your gym brand, primary branch, and owner portal.",
    route: "/dashboard/gym-owner",
    roleCode: "GYM_OWNER",
    icon: Building2,
  },
  {
    key: "member",
    shortLabel: "Member",
    title: "Member Gym Enrollment",
    subtitle: "Pick your membership plan and activate your QR pass & workout tracker.",
    route: "/dashboard/member",
    roleCode: "MEMBER",
    icon: User,
  },
  {
    key: "trainer",
    shortLabel: "Trainer",
    title: "Fitness Coach Registration",
    subtitle: "Set up your coaching profile to manage clients, workouts, and PT slots.",
    route: "/dashboard/trainer",
    roleCode: "TRAINER",
    icon: Dumbbell,
  },
  {
    key: "reception",
    shortLabel: "Reception",
    title: "Front Desk Staff Onboarding",
    subtitle: "Activate front-desk check-in, UPI fee collection, and renewals.",
    route: "/dashboard/reception",
    roleCode: "RECEPTIONIST",
    icon: UserCheck,
  },
  {
    key: "super_admin",
    shortLabel: "Admin",
    title: "Platform Admin Setup",
    subtitle: "Access SaaS tenant operations and multi-gym analytics.",
    route: "/dashboard/super-admin",
    roleCode: "SUPER_ADMIN",
    icon: Shield,
  },
];

const MEMBER_GYM_PLANS = [
  { id: "Core Strength", price: "₹1,999/mo", note: "Gym floor + locker" },
  { id: "All-Access Elite", price: "₹3,499/mo", note: "All clubs + classes", popular: true },
  { id: "Hybrid + PT", price: "₹6,499/mo", note: "4 PT sessions incl." },
  { id: "Studio Classes", price: "₹2,499/mo", note: "HIIT, Yoga & Spin" },
];

const REGISTER_ROLE_VISUALS: Record<
  RoleKey,
  {
    heroImage: string;
    objectPosition: string;
    pill: string;
    headline: string;
    quote: string;
    steps: Array<{ title: string; desc: string }>;
  }
> = {
  gym_owner: {
    heroImage: "/images/gym-interior.jpg",
    objectPosition: "object-center",
    pill: "Club Founder Onboarding",
    headline: "Build a club members are proud to walk into.",
    quote: "“Manage multi-branch revenue, GST invoices, and team performance with clarity.”",
    steps: [
      { title: "1. Brand & Branch Setup", desc: "Launch your club workspace with INR & IST defaults" },
      { title: "2. Team & Gate Permissions", desc: "Authorize receptionists, trainers & branches" },
      { title: "3. Real-Time ₹ Analytics", desc: "Overall vs branch-wise collection & renewal tracking" },
    ],
  },
  member: {
    heroImage: "/images/hero-gym.jpg",
    objectPosition: "object-[55%_15%]",
    pill: "Athlete Membership Enrollment",
    headline: "Your strongest version starts on day one.",
    quote: "“Consistency beats intensity — track every workout, meal, and streak in one place.”",
    steps: [
      { title: "1. Pick Your Plan", desc: "Choose Strength, Elite All-Access, or Hybrid PT" },
      { title: "2. Instant QR Card", desc: "Walk through club gates with dynamic mobile QR" },
      { title: "3. Workouts & Nutrition", desc: "Follow trainer splits, hydration goals & progress graphs" },
    ],
  },
  trainer: {
    heroImage: "/images/personal-trainer.jpg",
    objectPosition: "object-[50%_12%]",
    pill: "Coach Onboarding • Inspire Results",
    headline: "Coach smarter, transform more members.",
    quote: "“Great coaches build discipline, track every rep, and celebrate every milestone.”",
    steps: [
      { title: "1. Specialty & Branch", desc: "Link your profile to your floor & coaching schedule" },
      { title: "2. PT & Plan Builder", desc: "Assign custom workouts & nutrition macro targets" },
      { title: "3. Automated ₹ Payouts", desc: "Verify sessions and track your commission ledger" },
    ],
  },
  reception: {
    heroImage: "/images/group-fitness.jpg",
    objectPosition: "object-[50%_18%]",
    pill: "Front Desk Excellence",
    headline: "Fast check-ins. Warm welcomes. Zero queues.",
    quote: "“Every smooth member greeting builds loyalty across the whole club.”",
    steps: [
      { title: "1. Shift & Branch Link", desc: "Connect your desk station to live club capacity" },
      { title: "2. Walk-In & UPI Desk", desc: "Onboard new members & print GST receipts in seconds" },
      { title: "3. Daily Cash Register", desc: "Track renewals and close evening shift tallies cleanly" },
    ],
  },
  super_admin: {
    heroImage: "/images/equipment/power-rack.jpg",
    objectPosition: "object-center",
    pill: "SaaS Platform Operations",
    headline: "Scale fitness networks with enterprise control.",
    quote: "“One multi-tenant core empowering independent gym businesses across India.”",
    steps: [
      { title: "1. Tenant Isolation", desc: "Each gym brand stays strictly partitioned" },
      { title: "2. SaaS Tier Governance", desc: "Monitor subscriptions, MRR, and platform growth" },
      { title: "3. Support & Compliance", desc: "Centralized tickets, webhooks & audit logs" },
    ],
  },
};

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useApp();
  const [selectedRole, setSelectedRole] = useState<RoleKey>("gym_owner");
  const [submitting, setSubmitting] = useState(false);

  // Shared fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Role-specific fields
  const [gymName, setGymName] = useState("");
  const [city, setCity] = useState("Bengaluru, KA");
  const [branchName, setBranchName] = useState("Indiranagar Flagship");
  const [specialty, setSpecialty] = useState("Strength & Hypertrophy");
  const [shiftWindow, setShiftWindow] = useState("Morning (06:00 AM – 02:00 PM)");
  const [memberPlan, setMemberPlan] = useState(MEMBER_GYM_PLANS[1].id);

  const activeRoleCfg = ROLE_CARDS.find((r) => r.key === selectedRole) ?? ROLE_CARDS[0];
  const activeVisual = REGISTER_ROLE_VISUALS[selectedRole];

  const storeRoleSessionAndRedirect = (
    role: RoleKey,
    resolvedName: string,
    resolvedEmail: string,
    clubTitle: string,
    modeLabel = "Demo Mode"
  ) => {
    const cfg = ROLE_CARDS.find((r) => r.key === role) ?? ROLE_CARDS[0];
    setAuthSession({
      accessToken: `demo-onboard-${role}`,
      refreshToken: `demo-refresh-${role}`,
      activeTenantId: role === "super_admin" ? null : "tenant-vajra-fitness",
      activeBranchId: role === "super_admin" ? null : "br-downtown",
      user: {
        id: `onboard-${role}-${Date.now()}`,
        email: resolvedEmail,
        fullName: resolvedName,
        isPlatformUser: role === "super_admin",
        activeTenantId: role === "super_admin" ? null : "tenant-vajra-fitness",
        roles: [cfg.roleCode],
        permissions: ["*"],
        tenants:
          role === "super_admin"
            ? undefined
            : [
                {
                  tenantId: "tenant-vajra-fitness",
                  name: clubTitle,
                  slug: "vajra-fitness",
                  status: "ACTIVE",
                  roleCode: cfg.roleCode,
                  branchId: "br-downtown",
                  branchName,
                },
              ],
      },
    });
    showToast({
      title: `Welcome, ${resolvedName}!`,
      description: `Registered for ${cfg.shortLabel} access (${modeLabel}).`,
      variant: "success",
    });
    router.push(cfg.route);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.includes("@")) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setFormError("Password must be at least 6 characters.");
      return;
    }

    if (selectedRole === "gym_owner") {
      if (gymName.trim().length < 2) {
        setFormError("Please enter your gym brand name.");
        return;
      }
      setSubmitting(true);
      try {
        await authApi.registerGym({
          ownerName: fullName.trim(),
          gymName: gymName.trim(),
          city: city.trim() || "Bengaluru, KA",
          email: email.trim(),
          password,
          planCode: "GROWTH",
        });
        showToast({
          title: `${gymName.trim()} workspace created`,
          description: "Provisioned Gym Owner workspace via FitFlow API.",
          variant: "success",
        });
        router.push("/dashboard/gym-owner");
      } catch (err) {
        if (
          err instanceof ApiNetworkError ||
          (err instanceof ApiError && err.status >= 500)
        ) {
          storeRoleSessionAndRedirect(
            "gym_owner",
            fullName.trim(),
            email.trim(),
            gymName.trim(),
            "Demo Mode"
          );
        } else if (err instanceof ApiError) {
          setFormError(err.message);
        } else {
          setFormError("Unable to create gym workspace.");
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Member, Trainer, Reception, Super Admin onboarding
    storeRoleSessionAndRedirect(
      selectedRole,
      fullName.trim(),
      email.trim(),
      selectedRole === "member" ? `Vajra Fitness • ${memberPlan}` : "Vajra Fitness Club",
      selectedRole === "member" ? `${memberPlan} Plan` : "Role Workspace"
    );
  };

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] flex items-center justify-center p-3 sm:p-5 lg:p-6 relative overflow-x-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-80 w-[680px] rounded-full bg-[#B7F34A]/10 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-6xl rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl overflow-hidden grid lg:grid-cols-12">
        {/* LEFT VISUAL SHOWCASE — Dynamic Per Selected Role */}
        <div
          key={selectedRole}
          className="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-7 text-[#F8FAF7] min-h-[640px] overflow-hidden bg-[#0B0F0E]"
        >
          <Image
            src={activeVisual.heroImage}
            alt={activeRoleCfg.title}
            fill
            priority
            quality={90}
            sizes="(max-width: 1024px) 100vw, 45vw"
            className={cn(
              "object-cover brightness-125 contrast-110 saturate-110 transition-all duration-500",
              activeVisual.objectPosition
            )}
          />
          {/* Subtle top vignette for logo legibility while leaving upper/middle photo clear & vivid */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0B0F0E]/70 via-[#0B0F0E]/25 to-transparent" />
          {/* Bottom-only editorial gradient for crisp copy & step cards */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F0E] via-[#0B0F0E]/72 via-[46%] to-transparent" />

          <div className="relative z-10 flex items-center justify-between">
            <FitFlowLogo href="/" size="md" forceLightText />
            <Badge
              variant="lime"
              className="bg-[#0B0F0E]/80 text-[#B7F34A] border-[#B7F34A]/50 backdrop-blur-md"
            >
              {activeRoleCfg.shortLabel} Onboarding
            </Badge>
          </div>

          <div className="relative z-10 space-y-3.5 mt-auto pt-36 animate-in fade-in duration-300">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B7F34A]/45 bg-[#0B0F0E]/75 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[#B7F34A]">
                <Sparkles className="h-3.5 w-3.5" /> {activeVisual.pill}
              </div>
              <h2 className="text-[1.65rem] font-extrabold leading-tight tracking-tight drop-shadow-sm">
                {activeVisual.headline}
              </h2>
              <p className="text-xs italic text-[#B7F34A] border-l-2 border-[#B7F34A] pl-3 py-0.5">
                {activeVisual.quote}
              </p>
            </div>

            <div className="space-y-2">
              {activeVisual.steps.map((step) => (
                <div
                  key={step.title}
                  className="flex items-start gap-2.5 rounded-xl border border-white/15 bg-[#0B0F0E]/72 backdrop-blur-md px-3.5 py-2"
                >
                  <Check className="h-4 w-4 text-[#B7F34A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-[#F8FAF7]">{step.title}</p>
                    <p className="text-[11px] text-[#C7D0C9]">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#0B0F0E]/80 backdrop-blur-md px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#B7F34A]" />
                <span className="text-[#C7D0C9]">All Partner Gyms • INR (₹) • IST</span>
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1 font-semibold text-[#B7F34A] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Home
              </Link>
            </div>
          </div>
        </div>

        {/* RIGHT ROLE-BASED REGISTRATION PANEL */}
        <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-4 bg-[var(--bg-card)]">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="lg:hidden">
                <FitFlowLogo href="/" size="sm" />
              </div>
              <div className="hidden lg:flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                Get Started • Select Your Role
              </div>
              <Badge variant="lime">{activeRoleCfg.shortLabel} Account</Badge>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                {activeRoleCfg.title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                {activeRoleCfg.subtitle}
              </p>
            </div>

            {/* Role Selector Row */}
            <div className="grid grid-cols-5 gap-1.5">
              {ROLE_CARDS.map((role) => {
                const Icon = role.icon;
                const active = selectedRole === role.key;
                return (
                  <button
                    key={role.key}
                    type="button"
                    onClick={() => {
                      setSelectedRole(role.key);
                      setFormError(null);
                    }}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border p-2 text-[11px] font-medium transition-all cursor-pointer",
                      active
                        ? "border-[#B7F34A] bg-[#B7F34A]/15 text-[var(--text-main)] font-semibold shadow-sm"
                        : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[#B7F34A]/50 hover:text-[var(--text-main)]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        active ? "text-[#B7F34A]" : "text-[var(--text-secondary)]"
                      )}
                    />
                    <span className="truncate w-full text-center">{role.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    {selectedRole === "gym_owner" ? "Owner Full Name" : "Full Name"}
                  </label>
                  <Input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      selectedRole === "gym_owner"
                        ? "Rohan Deshmukh"
                        : selectedRole === "trainer"
                        ? "Coach Meera Sharma"
                        : selectedRole === "reception"
                        ? "Neha Kulkarni"
                        : "Aarav Mehta"
                    }
                    className="mt-1"
                    required
                  />
                </div>

                {selectedRole === "gym_owner" ? (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Gym Brand Name
                    </label>
                    <Input
                      value={gymName}
                      onChange={(e) => setGymName(e.target.value)}
                      placeholder="Vajra Fitness Club"
                      className="mt-1"
                      required
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Mobile Number (+91)
                    </label>
                    <Input
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+91 98450 10142"
                      className="mt-1"
                    />
                  </div>
                )}

                {selectedRole === "gym_owner" && (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Primary City & State
                    </label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bengaluru, KA"
                      className="mt-1"
                    />
                  </div>
                )}

                {(selectedRole === "member" ||
                  selectedRole === "trainer" ||
                  selectedRole === "reception") && (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Preferred Club Branch
                    </label>
                    <Select
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      className="mt-1"
                    >
                      <option value="Indiranagar Flagship">Indiranagar Flagship</option>
                      <option value="Koramangala Club">Koramangala Club</option>
                      <option value="HSR Layout Studio">HSR Layout Studio</option>
                    </Select>
                  </div>
                )}

                {selectedRole === "trainer" && (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Coaching Specialization
                    </label>
                    <Input
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="Strength & Hypertrophy"
                      className="mt-1"
                    />
                  </div>
                )}

                {selectedRole === "reception" && (
                  <div>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Desk Shift Timing
                    </label>
                    <Select
                      value={shiftWindow}
                      onChange={(e) => setShiftWindow(e.target.value)}
                      className="mt-1"
                    >
                      <option value="Morning (06:00 AM – 02:00 PM)">Morning (06:00 AM – 02:00 PM)</option>
                      <option value="Evening (02:00 PM – 10:00 PM)">Evening (02:00 PM – 10:00 PM)</option>
                    </Select>
                  </div>
                )}

                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Email Address
                  </label>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="name@vajrafitness.in"
                    className="mt-1"
                    required
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Create Password
                  </label>
                  <Input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="Min. 6 characters"
                    className="mt-1"
                    required
                  />
                </div>
              </div>

              {/* Membership Plan Picker — ONLY shown for Gym Members */}
              {selectedRole === "member" && (
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)] block mb-1.5">
                    Select Gym Membership Plan (INR)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {MEMBER_GYM_PLANS.map((plan) => {
                      const active = memberPlan === plan.id;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setMemberPlan(plan.id)}
                          className={cn(
                            "rounded-xl border p-2.5 text-left transition-all cursor-pointer",
                            active
                              ? "border-[#B7F34A] bg-[#B7F34A]/15 shadow-sm"
                              : "border-[var(--border-color)] bg-[var(--bg-secondary)] hover:border-[#B7F34A]/45"
                          )}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold text-[var(--text-main)] truncate">
                              {plan.id}
                            </span>
                            {plan.popular && (
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B7F34A] shrink-0" />
                            )}
                          </div>
                          <p className="text-xs font-semibold text-[#B7F34A] mt-0.5">
                            {plan.price}
                          </p>
                          <p className="text-[10px] text-[var(--text-secondary)] truncate">
                            {plan.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {formError && <p className="text-xs text-[#F06464]">{formError}</p>}

              <Button type="submit" className="w-full h-10" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Setting up workspace...
                  </>
                ) : (
                  <>
                    {selectedRole === "gym_owner"
                      ? "Create Gym Workspace & Continue"
                      : selectedRole === "member"
                      ? `Enroll in ${memberPlan} & Open Portal`
                      : `Register as ${activeRoleCfg.shortLabel} & Continue`}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs text-[var(--text-secondary)]">
            <span>
              Already have an account?{" "}
              <Link
                href={`/login?portal=${selectedRole}`}
                className="text-[var(--accent-text)] font-semibold hover:underline"
              >
                Sign in as {activeRoleCfg.shortLabel}
              </Link>
            </span>
            <Link href="/" className="hover:text-[var(--text-main)] hover:underline">
              Back to Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
