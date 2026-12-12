"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Dumbbell,
  Loader2,
  Mail,
  QrCode,
  Shield,
  Smartphone,
  Sparkles,
  User,
  UserCheck,
  Zap,
} from "lucide-react";
import { FitFlowLogo } from "@/components/shared/fitflow-logo";
import { Badge, Button, Input, Modal } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/theme-provider";
import { ApiError, ApiNetworkError, setAuthSession } from "@/lib/api-client";
import { authApi } from "@/lib/fitflow-api";
import { cn } from "@/lib/utils";

type PortalKey = "gym_owner" | "reception" | "trainer" | "member" | "super_admin";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginValues = z.infer<typeof loginSchema>;

const PORTAL_ROUTES: Record<PortalKey, string> = {
  gym_owner: "/dashboard/gym-owner",
  reception: "/dashboard/reception",
  trainer: "/dashboard/trainer",
  member: "/dashboard/member",
  super_admin: "/dashboard/super-admin",
};

const PORTAL_CONFIG: Record<
  PortalKey,
  {
    shortLabel: string;
    label: string;
    email: string;
    password: string;
    mobile: string;
    fullName: string;
    roles: string[];
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  gym_owner: {
    shortLabel: "Owner",
    label: "Gym Owner Portal",
    email: "rohan@vajrafitness.in",
    password: "FitFlow@Dev2026!",
    mobile: "9845011200",
    fullName: "Rohan Deshmukh",
    roles: ["GYM_OWNER"],
    icon: Building2,
  },
  reception: {
    shortLabel: "Reception",
    label: "Reception Desk",
    email: "neha@vajrafitness.in",
    password: "FitFlow@Dev2026!",
    mobile: "9845010155",
    fullName: "Neha Kulkarni",
    roles: ["RECEPTIONIST"],
    icon: UserCheck,
  },
  trainer: {
    shortLabel: "Trainer",
    label: "Trainer Portal",
    email: "meera.sharma@fitflow.in",
    password: "FitFlow@Dev2026!",
    mobile: "9845020210",
    fullName: "Coach Meera Sharma",
    roles: ["TRAINER"],
    icon: Dumbbell,
  },
  member: {
    shortLabel: "Member",
    label: "Member Portal",
    email: "aarav.mehta@example.in",
    password: "FitFlow@Dev2026!",
    mobile: "9845010142",
    fullName: "Aarav Mehta",
    roles: ["MEMBER"],
    icon: User,
  },
  super_admin: {
    shortLabel: "Admin",
    label: "Super Admin SaaS",
    email: "admin@fitflow.platform",
    password: "FitFlow@Dev2026!",
    mobile: "9845090001",
    fullName: "FitFlow India Admin",
    roles: ["SUPER_ADMIN"],
    icon: Shield,
  },
};

const ROLE_VISUALS: Record<
  PortalKey,
  {
    heroImage: string;
    heroAlt: string;
    objectPosition: string;
    pill: string;
    headline: string;
    description: string;
    quote: string;
    highlights: Array<{ image: string; title: string; subtitle: string }>;
  }
> = {
  gym_owner: {
    heroImage: "/images/gym-interior.jpg",
    heroAlt: "Modern commercial gym interior managed by FitFlow",
    objectPosition: "object-center",
    pill: "Club Leadership • Multi-Branch Control",
    headline: "Build the fitness empire your city trusts.",
    description:
      "Track consolidated & branch-wise ₹ revenue, 18% GST billing, trainer productivity, and real-time occupancy from one executive console.",
    quote: "“Great clubs don’t just count memberships — they compound discipline.”",
    highlights: [
      { image: "/images/equipment/power-rack.jpg", title: "Branch P&L", subtitle: "Overall & Branch-Wise" },
      { image: "/images/personal-trainer.jpg", title: "Team & PT", subtitle: "Coach Commissions" },
      { image: "/images/group-fitness.jpg", title: "UPI & GST", subtitle: "Automated Billing" },
    ],
  },
  reception: {
    heroImage: "/images/group-fitness.jpg",
    heroAlt: "Energetic fitness club floor and reception check-in",
    objectPosition: "object-[50%_18%]",
    pill: "Front Desk • First Impression Champions",
    headline: "Turn every walk-in into a lifelong member.",
    description:
      "Deliver zero-wait QR check-ins, instant UPI/card fee collection, walk-in trial onboarding, and clean evening cash-closing summaries.",
    quote: "“Your energy at the front desk sets the tone for every athlete’s workout.”",
    highlights: [
      { image: "/images/hero-gym.jpg", title: "Fast QR Scan", subtitle: "2-Second Check-In" },
      { image: "/images/gym-interior.jpg", title: "UPI Receipts", subtitle: "Zero Desk Friction" },
      { image: "/images/equipment/curve-treadmill.jpg", title: "Renewal Alerts", subtitle: "Proactive Follow-Ups" },
    ],
  },
  trainer: {
    heroImage: "/images/personal-trainer.jpg",
    heroAlt: "Personal fitness coach guiding an athlete with workout tracking",
    objectPosition: "object-[50%_12%]",
    pill: "Elite Coaching • Transform Lives Daily",
    headline: "Stronger habits. Stronger athletes. Your coaching edge.",
    description:
      "Verify 1-on-1 PT sessions, assign structured hypertrophy splits, tailor macro diet plans, and monitor monthly ₹ commissions cleanly.",
    quote: "“A great coach sees the champion inside every member before they see it themselves.”",
    highlights: [
      { image: "/images/equipment/dumbbell-kettlebell.jpg", title: "Workout Splits", subtitle: "Exercise Library" },
      { image: "/images/equipment/cable-crossover.jpg", title: "PT Verification", subtitle: "Session Credits" },
      { image: "/images/hero-gym.jpg", title: "Macro Plans", subtitle: "Client Progress" },
    ],
  },
  member: {
    heroImage: "/images/hero-gym.jpg",
    heroAlt: "Athletes training hard inside a luxury dark fitness studio",
    objectPosition: "object-[55%_15%]",
    pill: "Member Journey • Every Rep Counts",
    headline: "Discipline today builds the strength of tomorrow.",
    description:
      "Unlock club gates with your dynamic QR card, check live floor occupancy before leaving home, track rest timers, meals, and streaks.",
    quote: "“Show up even on the quiet days — consistency always beats intensity.”",
    highlights: [
      { image: "/images/equipment/power-rack.jpg", title: "QR Entry Pass", subtitle: "Live Crowd Meter" },
      { image: "/images/equipment/rowing-machine.jpg", title: "Set & Rest Timer", subtitle: "Daily Workout Log" },
      { image: "/images/group-fitness.jpg", title: "Classes & Diet", subtitle: "Water & Streak Sync" },
    ],
  },
  super_admin: {
    heroImage: "/images/equipment/power-rack.jpg",
    heroAlt: "Industrial commercial gym equipment representing SaaS platform scale",
    objectPosition: "object-center",
    pill: "Platform Operations • Nationwide Scale",
    headline: "Powering India’s fastest-growing fitness clubs.",
    description:
      "Monitor multi-tenant gym health across Bengaluru, Mumbai, Hyderabad & Pune, manage SaaS tiers in INR, and inspect security audit trails.",
    quote: "“Built for multi-city scale, strict tenant isolation, and uninterrupted uptime.”",
    highlights: [
      { image: "/images/gym-interior.jpg", title: "SaaS Tenants", subtitle: "Isolated Club Data" },
      { image: "/images/personal-trainer.jpg", title: "MRR & ARR", subtitle: "Subscription Analytics" },
      { image: "/images/group-fitness.jpg", title: "Audit Logs", subtitle: "Support & Integrations" },
    ],
  },
};

const GOOGLE_PREVIEW_ACCOUNTS: Array<{
  name: string;
  email: string;
  portal: PortalKey;
  roleTitle: string;
}> = [
  {
    name: "Rohan Deshmukh",
    email: "rohan.deshmukh@gmail.com",
    portal: "gym_owner",
    roleTitle: "Gym Owner • Vajra Fitness Club",
  },
  {
    name: "Coach Meera Sharma",
    email: "meera.sharma.coach@gmail.com",
    portal: "trainer",
    roleTitle: "Head Strength Coach",
  },
  {
    name: "Aarav Mehta",
    email: "aarav.mehta.fit@gmail.com",
    portal: "member",
    roleTitle: "All-Access Elite Member",
  },
  {
    name: "Neha Kulkarni",
    email: "neha.kulkarni.desk@gmail.com",
    portal: "reception",
    roleTitle: "Front Desk Lead",
  },
  {
    name: "FitFlow India Admin",
    email: "ops.admin@fitflow.in",
    portal: "super_admin",
    roleTitle: "FitFlow Super Admin",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useApp();
  const [submitting, setSubmitting] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState<PortalKey>("gym_owner");
  const [authMethod, setAuthMethod] = useState<"email" | "mobile">("email");

  // Mobile OTP state
  const [mobileNumber, setMobileNumber] = useState(PORTAL_CONFIG.gym_owner.mobile);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [demoOtpCode, setDemoOtpCode] = useState("482910");
  const [mobileError, setMobileError] = useState<string | null>(null);

  // Google preview modal state
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: PORTAL_CONFIG.gym_owner.email,
      password: PORTAL_CONFIG.gym_owner.password,
    },
  });

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("portal") as PortalKey | null;
    if (!param || !(param in PORTAL_CONFIG)) return;
    const cfg = PORTAL_CONFIG[param];
    setValue("email", cfg.email);
    setValue("password", cfg.password);
    const timer = window.setTimeout(() => {
      setSelectedPortal(param);
      setMobileNumber(cfg.mobile);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [setValue]);

  const navigateDemoFallback = (
    portal: PortalKey,
    customName?: string,
    customEmail?: string,
    modeLabel = "Demo Mode"
  ) => {
    const profile = PORTAL_CONFIG[portal];
    setAuthSession({
      accessToken: "demo-preview-token",
      refreshToken: "demo-preview-refresh",
      activeTenantId: portal === "super_admin" ? null : "tenant-vajra-fitness",
      activeBranchId: portal === "super_admin" ? null : "br-downtown",
      user: {
        id: `demo-${portal}`,
        email: customEmail ?? profile.email,
        fullName: customName ?? profile.fullName,
        isPlatformUser: portal === "super_admin",
        activeTenantId: portal === "super_admin" ? null : "tenant-vajra-fitness",
        roles: profile.roles,
        permissions: ["*"],
      },
    });
    showToast({
      title: `Signed in (${modeLabel})`,
      description: `Opened ${profile.label} for ${customName ?? profile.fullName}.`,
      variant: "info",
    });
    router.push(PORTAL_ROUTES[portal]);
  };

  const performLogin = async (
    email: string,
    password: string,
    preferredPortal: PortalKey
  ) => {
    if (preferredPortal === "trainer" || preferredPortal === "member") {
      navigateDemoFallback(preferredPortal, undefined, email, "Role Workspace");
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.login(email, password);
      const roles = res.user.roles ?? [];
      let targetRoute = PORTAL_ROUTES[preferredPortal];
      if (res.user.isPlatformUser || roles.includes("SUPER_ADMIN")) {
        targetRoute = "/dashboard/super-admin";
      } else if (roles.includes("RECEPTIONIST")) {
        targetRoute = "/dashboard/reception";
      } else if (roles.includes("GYM_OWNER") || roles.includes("BRANCH_MANAGER")) {
        targetRoute = "/dashboard/gym-owner";
      }

      showToast({
        title: `Signed in as ${res.user.fullName}`,
        description: "Connected to FitFlow Backend API.",
        variant: "success",
      });
      router.push(targetRoute);
    } catch (err) {
      if (
        err instanceof ApiNetworkError ||
        (err instanceof ApiError && err.status >= 500)
      ) {
        navigateDemoFallback(preferredPortal, undefined, email, "Demo Fallback");
      } else if (err instanceof ApiError) {
        showToast({
          title: "Sign in failed",
          description: err.message,
          variant: "warning",
        });
      } else {
        showToast({
          title: "Unexpected error",
          description: "Unable to sign in right now.",
          variant: "warning",
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = async (data: LoginValues) => {
    await performLogin(data.email, data.password, selectedPortal);
  };

  const handleSelectRole = (portal: PortalKey) => {
    const cfg = PORTAL_CONFIG[portal];
    setSelectedPortal(portal);
    setValue("email", cfg.email);
    setValue("password", cfg.password);
    setMobileNumber(cfg.mobile);
    setOtpSent(false);
    setMobileError(null);
  };

  const handleInstantRoleLogin = async (portal: PortalKey) => {
    handleSelectRole(portal);
    const cfg = PORTAL_CONFIG[portal];
    await performLogin(cfg.email, cfg.password, portal);
  };

  const handleSendMobileOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mobileNumber.replace(/\D/g, "");
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setMobileError("Enter a valid 10-digit Indian mobile number starting with 6–9.");
      return;
    }
    setMobileError(null);
    const generated = String(Math.floor(100000 + Math.random() * 899999));
    setDemoOtpCode(generated);
    setOtpInput(generated);
    setOtpSent(true);
    showToast({
      title: "Simulated SMS OTP Ready",
      description: `Demo OTP ${generated} generated for +91 ${cleaned}.`,
      variant: "info",
    });
  };

  const handleVerifyMobileOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput.trim() !== demoOtpCode) {
      setMobileError(`OTP mismatch. Use the displayed Demo OTP: ${demoOtpCode}`);
      return;
    }
    setMobileError(null);
    const cleaned = mobileNumber.replace(/\D/g, "");
    navigateDemoFallback(
      selectedPortal,
      `${PORTAL_CONFIG[selectedPortal].fullName} (+91 ${cleaned.slice(-4)})`,
      undefined,
      "Mobile OTP Demo"
    );
  };

  const handleGoogleAccountSelect = (account: (typeof GOOGLE_PREVIEW_ACCOUNTS)[number]) => {
    setGoogleModalOpen(false);
    navigateDemoFallback(account.portal, account.name, account.email, "Google OAuth Preview");
  };

  const activeCfg = PORTAL_CONFIG[selectedPortal];
  const activeVisual = ROLE_VISUALS[selectedPortal];

  return (
    <div className="min-h-screen w-full bg-[var(--bg-primary)] flex items-center justify-center p-3 sm:p-5 lg:p-6 relative overflow-x-hidden">
      {/* Subtle ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-80 w-[680px] rounded-full bg-[#B7F34A]/10 blur-[120px]"
      />

      <div className="relative z-10 w-full max-w-6xl rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl overflow-hidden grid lg:grid-cols-12">
        {/* LEFT VISUAL PANEL — Crisp Unobstructed Upper Gym Photography + Bottom Editorial Dock */}
        <div
          key={selectedPortal}
          className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-7 text-[#F8FAF7] min-h-[650px] overflow-hidden bg-[#0B0F0E]"
        >
          <Image
            src={activeVisual.heroImage}
            alt={activeVisual.heroAlt}
            fill
            priority
            quality={90}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={cn(
              "object-cover brightness-125 contrast-110 saturate-110 transition-all duration-500",
              activeVisual.objectPosition
            )}
          />
          {/* Subtle top header readability vignette leaving upper/middle 45% clear and vivid */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0B0F0E]/70 via-[#0B0F0E]/25 to-transparent" />
          {/* Smooth lower editorial gradient for crisp text legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0F0E] via-[#0B0F0E]/70 via-[42%] to-transparent" />

          {/* Top Bar on Photo */}
          <div className="relative z-10 flex items-center justify-between">
            <FitFlowLogo href="/" size="md" forceLightText />
            <Badge
              variant="lime"
              className="bg-[#0B0F0E]/80 text-[#B7F34A] border-[#B7F34A]/50 backdrop-blur-md"
            >
              {activeCfg.shortLabel} View • INR (₹)
            </Badge>
          </div>

          {/* Lower Motivational Copy + Role Collage (anchored down to reveal clear photo above) */}
          <div className="relative z-10 space-y-3.5 mt-auto pt-28 animate-in fade-in duration-300">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#B7F34A]/45 bg-[#0B0F0E]/75 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[#B7F34A]">
                <Sparkles className="h-3.5 w-3.5" /> {activeVisual.pill}
              </div>
              <h2 className="text-[1.7rem] font-extrabold leading-tight tracking-tight drop-shadow-sm">
                {activeVisual.headline}
              </h2>
              <p className="text-xs sm:text-[13px] text-[#D4DCD6] max-w-md leading-relaxed">
                {activeVisual.description}
              </p>
              <p className="text-xs italic text-[#B7F34A] border-l-2 border-[#B7F34A] pl-3 py-0.5">
                {activeVisual.quote}
              </p>
            </div>

            {/* 3 Role-Specific Feature Photo Thumbnails */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {activeVisual.highlights.map((item) => (
                <div
                  key={item.title}
                  className="group relative overflow-hidden rounded-2xl border border-white/20 bg-[#111816]/85 backdrop-blur-md shadow-lg"
                >
                  <div className="relative h-20 w-full">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes="180px"
                      quality={85}
                      className="object-cover brightness-110 group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2">
                      <p className="text-[11px] font-bold leading-tight truncate text-white">{item.title}</p>
                      <p className="text-[9px] text-[#B7F34A] truncate">{item.subtitle}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Strip */}
            <div className="flex items-center justify-between rounded-2xl border border-white/15 bg-[#0B0F0E]/80 backdrop-blur-md px-4 py-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <QrCode className="h-4 w-4 text-[#B7F34A]" />
                <span className="text-[#C7D0C9]">
                  {activeCfg.label} • <span className="text-[#F8FAF7] font-medium">All Partner Gyms</span>
                </span>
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

        {/* RIGHT SIGN-IN PANEL — Fits Cleanly on One Screen */}
        <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between gap-4 bg-[var(--bg-card)]">
          <div className="space-y-4">
            {/* Compact Header (Mobile logo + Title + Selected Role Badge) */}
            <div className="flex items-center justify-between gap-3">
              <div className="lg:hidden">
                <FitFlowLogo href="/" size="sm" />
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                  Authorized Workspace Sign-In
                </p>
              </div>
              <Badge variant="lime">{activeCfg.label}</Badge>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[var(--text-main)]">
                Welcome back to FitFlow
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-0.5">
                Pick your role below and sign in via Email, Mobile +91 OTP, or Google.
              </p>
            </div>

            {/* Continue with Google */}
            <Button
              type="button"
              variant="secondary"
              className="w-full justify-center gap-2.5 h-10"
              onClick={() => setGoogleModalOpen(true)}
              disabled={submitting}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.4c-.2 1.2-1.5 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.2 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                />
              </svg>
              <span>Continue with Google (Demo Preview)</span>
            </Button>

            {/* Sign-in Method Tabs */}
            <div className="grid grid-cols-2 rounded-xl bg-[var(--bg-secondary)] p-1 border border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setAuthMethod("email")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  authMethod === "email"
                    ? "bg-[#B7F34A] text-[#0B0F0E]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                }`}
              >
                <Mail className="h-3.5 w-3.5" /> Email & Password
              </button>
              <button
                type="button"
                onClick={() => setAuthMethod("mobile")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  authMethod === "mobile"
                    ? "bg-[#B7F34A] text-[#0B0F0E]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile +91 OTP
              </button>
            </div>

            {/* Form (NO redundant dropdown box) */}
            {authMethod === "email" ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Email Address
                  </label>
                  <Input {...register("email")} type="email" className="mt-1" />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#F06464]">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Password
                  </label>
                  <Input {...register("password")} type="password" className="mt-1" />
                  {errors.password && (
                    <p className="mt-1 text-xs text-[#F06464]">{errors.password.message}</p>
                  )}
                </div>

                <Button type="submit" className="w-full h-10" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in to {activeCfg.label}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form
                onSubmit={otpSent ? handleVerifyMobileOtp : handleSendMobileOtp}
                className="space-y-3"
              >
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">
                    Mobile Number (India +91)
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="flex h-10 items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 text-sm font-semibold text-[var(--text-main)]">
                      +91
                    </span>
                    <Input
                      type="tel"
                      maxLength={10}
                      placeholder="9845010142"
                      value={mobileNumber}
                      onChange={(e) => {
                        setMobileNumber(e.target.value.replace(/\D/g, ""));
                        setOtpSent(false);
                      }}
                    />
                  </div>
                </div>

                {otpSent && (
                  <div className="space-y-2">
                    <div className="rounded-xl border border-[#B7F34A]/35 bg-[#B7F34A]/10 px-3 py-1.5 text-xs text-[var(--text-main)]">
                      Demo OTP generated:{" "}
                      <span className="font-mono font-bold text-[#B7F34A]">{demoOtpCode}</span>
                    </div>
                    <Input
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 6-digit OTP"
                    />
                  </div>
                )}

                {mobileError && <p className="text-xs text-[#F06464]">{mobileError}</p>}

                <Button type="submit" className="w-full h-10">
                  {otpSent
                    ? `Verify OTP & Enter ${activeCfg.shortLabel}`
                    : `Send OTP for ${activeCfg.shortLabel}`}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>

          {/* Bottom Role Selector Cards + Instant Demo Launch */}
          <div className="border-t border-[var(--border-color)] pt-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                Select Role (Authorized Login)
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleInstantRoleLogin(selectedPortal)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                <Zap className="h-3 w-3" /> Instant {activeCfg.shortLabel} Entry
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {(Object.keys(PORTAL_CONFIG) as PortalKey[]).map((key) => {
                const cfg = PORTAL_CONFIG[key];
                const Icon = cfg.icon;
                const isSelected = selectedPortal === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleSelectRole(key)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border p-2 text-[11px] font-medium transition-all cursor-pointer disabled:opacity-60",
                      isSelected
                        ? "border-[#B7F34A] bg-[#B7F34A]/15 text-[var(--text-main)] font-semibold shadow-sm"
                        : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:border-[#B7F34A]/50 hover:text-[var(--text-main)]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isSelected ? "text-[#B7F34A]" : "text-[var(--text-secondary)]"
                      )}
                    />
                    <span className="truncate w-full text-center">{cfg.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1 text-xs text-[var(--text-secondary)]">
              <span>
                New club?{" "}
                <Link href="/register" className="text-[var(--accent-text)] font-semibold hover:underline">
                  Register your gym
                </Link>
              </span>
              <Link href="/" className="hover:text-[var(--text-main)] hover:underline">
                Back to Website
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Google OAuth Preview Modal */}
      <Modal
        open={googleModalOpen}
        onClose={() => setGoogleModalOpen(false)}
        title="Choose a Google Account (Frontend Demo)"
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Frontend OAuth preview — select which authorized role profile to simulate signing in with Google.
          </p>
          <div className="space-y-2">
            {GOOGLE_PREVIEW_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => handleGoogleAccountSelect(acct)}
                className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3 text-left flex items-center justify-between hover:border-[#B7F34A]/60 transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-main)]">{acct.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {acct.email} • {acct.roleTitle}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[#B7F34A]" />
              </button>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
