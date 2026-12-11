"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lock,
  LogOut,
  Menu,
  Moon,
  Power,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sun,
  User,
  X,
} from "lucide-react";
import { FitFlowLogo } from "@/components/shared/fitflow-logo";
import { useApp } from "@/components/providers/theme-provider";
import { Badge, Button, Card, Input, Modal, Select } from "@/components/ui/primitives";
import { MOCK_NOTIFICATIONS } from "@/mock-data/gym-data";
import { authApi } from "@/lib/fitflow-api";
import {
  getAuthSession,
  setAuthSession,
  StoredAuthSession,
  subscribeAuthSession,
} from "@/lib/api-client";
import { cn, getInitials } from "@/lib/utils";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface DashboardShellProps {
  roleLabel: string;
  userName: string;
  userTitle: string;
  navItems: DashboardNavItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

interface PortalRule {
  portalKey: "super_admin" | "gym_owner" | "reception" | "trainer" | "member";
  routePrefix: string;
  requiredTitle: string;
  allowedRoles: string[];
  allowPlatform?: boolean;
}

const PORTAL_ACCESS_RULES: PortalRule[] = [
  {
    portalKey: "super_admin",
    routePrefix: "/dashboard/super-admin",
    requiredTitle: "Super Admin / Platform Ops",
    allowedRoles: ["SUPER_ADMIN", "PLATFORM_SUPPORT"],
    allowPlatform: true,
  },
  {
    portalKey: "gym_owner",
    routePrefix: "/dashboard/gym-owner",
    requiredTitle: "Gym Owner / Centre Manager",
    allowedRoles: ["GYM_OWNER", "BRANCH_MANAGER", "ACCOUNTANT"],
  },
  {
    portalKey: "reception",
    routePrefix: "/dashboard/reception",
    requiredTitle: "Front Desk / Reception Executive",
    allowedRoles: ["RECEPTIONIST"],
  },
  {
    portalKey: "trainer",
    routePrefix: "/dashboard/trainer",
    requiredTitle: "Fitness Coach / Personal Trainer",
    allowedRoles: ["TRAINER"],
  },
  {
    portalKey: "member",
    routePrefix: "/dashboard/member",
    requiredTitle: "Club Member",
    allowedRoles: ["MEMBER"],
  },
];

function resolveAuthorizedRouteForUser(session: StoredAuthSession): string {
  const roles = session.user.roles ?? [];
  if (session.user.isPlatformUser || roles.includes("SUPER_ADMIN") || roles.includes("PLATFORM_SUPPORT")) {
    return "/dashboard/super-admin";
  }
  if (roles.includes("RECEPTIONIST")) return "/dashboard/reception";
  if (roles.includes("TRAINER")) return "/dashboard/trainer";
  if (roles.includes("MEMBER")) return "/dashboard/member";
  return "/dashboard/gym-owner";
}

interface ProfileDetails {
  fullName: string;
  email: string;
  phone: string;
  cityPin: string;
  clubBranch: string;
  panOrGstin: string;
  emergencyContact: string;
  language: string;
  whatsappAlerts: boolean;
  lastUpdated: string;
}

export function DashboardShell({
  roleLabel,
  userName,
  userTitle,
  navItems,
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  headerRight,
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme, showToast } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [profileModalTab, setProfileModalTab] = useState<"personal" | "updates" | null>(null);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const [authChecked, setAuthChecked] = useState(false);
  const [session, setSession] = useState<StoredAuthSession | null>(null);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  const matchedRule = PORTAL_ACCESS_RULES.find((r) => pathname?.startsWith(r.routePrefix));

  // Sync auth session on mount and across session updates
  useEffect(() => {
    const sync = () => {
      const current = getAuthSession();
      setSession(current);
      setAuthChecked(true);
      if (!current && matchedRule) {
        router.replace(`/login?portal=${matchedRule.portalKey}`);
      }
    };
    sync();
    return subscribeAuthSession(sync);
  }, [matchedRule, router]);

  // Close profile dropdown on outside click
  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const storageKey = `fitflow_profile_${matchedRule?.portalKey ?? "default"}`;

  const loadProfileDetails = (): ProfileDetails => {
    const base: ProfileDetails = {
      fullName: session?.user.fullName || userName,
      email: session?.user.email || "rohan@vajrafitness.in",
      phone: "+91 98450 11200",
      cityPin: "Bengaluru, Karnataka - 560038",
      clubBranch: userTitle,
      panOrGstin: "29AABCV4821M1Z5",
      emergencyContact: "+91 98450 99012",
      language: "English (India)",
      whatsappAlerts: true,
      lastUpdated: "12 Dec 2026, 01:45 AM IST",
    };
    if (typeof window === "undefined") return base;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return base;
      const saved = JSON.parse(raw) as Partial<ProfileDetails>;
      return {
        ...base,
        ...saved,
        fullName: saved.fullName || base.fullName,
        email: saved.email || base.email,
      };
    } catch {
      return base;
    }
  };

  const [profileForm, setProfileForm] = useState<ProfileDetails>({
    fullName: userName,
    email: "rohan@vajrafitness.in",
    phone: "+91 98450 11200",
    cityPin: "Bengaluru, Karnataka - 560038",
    clubBranch: userTitle,
    panOrGstin: "29AABCV4821M1Z5",
    emergencyContact: "+91 98450 99012",
    language: "English (India)",
    whatsappAlerts: true,
    lastUpdated: "12 Dec 2026, 01:45 AM IST",
  });

  const openProfileModal = (tab: "personal" | "updates") => {
    setProfileForm(loadProfileDetails());
    setProfileMenuOpen(false);
    setProfileModalTab(tab);
  };

  const displayedName = session?.user.fullName || userName;
  const displayedEmail = session?.user.email || profileForm.email;
  const unreadCount = notifications.filter((n) => !n.read).length;

  const isAuthorizedForRoute = (() => {
    if (!matchedRule) return true;
    if (!session) return false;
    const roles = session.user.roles ?? [];
    if (matchedRule.allowPlatform && session.user.isPlatformUser) return true;
    return roles.some((role) => matchedRule.allowedRoles.includes(role));
  })();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedAt = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }) + " IST";

    const nextDetails: ProfileDetails = { ...profileForm, lastUpdated: updatedAt };
    setProfileForm(nextDetails);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextDetails));
    } catch {
      // ignore quota error
    }

    if (session) {
      setAuthSession({
        ...session,
        user: {
          ...session.user,
          fullName: nextDetails.fullName.trim() || session.user.fullName,
          email: nextDetails.email.trim() || session.user.email,
        },
      });
    }

    setProfileModalTab(null);
    showToast({
      title: "Personal Info Updated",
      description: "Profile details and account preferences saved for this session.",
      variant: "success",
    });
  };

  const handleSignOut = async () => {
    setProfileMenuOpen(false);
    await authApi.logout();
    showToast({
      title: "Signed out",
      description: "Your current session has been closed.",
      variant: "info",
    });
    router.push("/login");
  };

  const handleSignOutAll = async () => {
    setProfileMenuOpen(false);
    await authApi.logoutAll();
    showToast({
      title: "Signed out of all devices",
      description: "All active web & mobile sessions have been revoked.",
      variant: "info",
    });
    router.push("/login");
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Loading / Redirecting if unauthenticated
  if (!authChecked || (!session && matchedRule)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4">
        <Card className="max-w-sm w-full p-6 text-center space-y-3">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#B7F34A]/15 text-[#B7F34A]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-lg font-bold text-[var(--text-main)]">Verifying Role Authorization</h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Checking signed-in credentials before opening {roleLabel}. Redirecting to sign in if required...
          </p>
        </Card>
      </div>
    );
  }

  // Strict Role Guard Screen when signed in with a different role
  if (session && !isAuthorizedForRoute && matchedRule) {
    const authorizedRoute = resolveAuthorizedRouteForUser(session);
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-primary)] px-4">
        <Card className="max-w-md w-full p-7 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F06464]/15 text-[#F06464]">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <Badge variant="error">Role Access Restricted</Badge>
            <h1 className="text-xl font-bold text-[var(--text-main)] mt-2">
              {matchedRule.requiredTitle} Access Only
            </h1>
            <p className="text-sm text-[var(--text-secondary)]">
              You are signed in as <span className="font-semibold text-[var(--text-main)]">{session.user.fullName}</span>{" "}
              ({session.user.roles.join(", ")}). Direct switching between different role dashboards is disabled.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button className="flex-1" onClick={() => router.push(authorizedRoute)}>
              Go to My Dashboard
            </Button>
            <Button variant="outline" className="flex-1" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" /> Sign Out & Switch
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const renderNavContent = (isMobile = false) => (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex flex-1 min-h-0 flex-col">
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-color)] px-4">
          {!collapsed || isMobile ? (
            <FitFlowLogo href="/" size="sm" />
          ) : (
            <Link
              href="/"
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-[#B7F34A] text-[#0B0F0E] font-extrabold text-sm"
            >
              FF
            </Link>
          )}
          {!isMobile && (
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          )}
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-[var(--text-secondary)]"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Role badge */}
        {(!collapsed || isMobile) && (
          <div className="shrink-0 px-4 pt-3 pb-2">
            <Badge variant="lime" className="w-full justify-center py-1">
              {roleLabel}
            </Badge>
          </div>
        )}

        {/* Navigation links */}
        <nav className="flex-1 min-h-0 space-y-1 px-2.5 py-2 overflow-y-auto" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onTabChange(item.id);
                  if (isMobile) setMobileOpen(false);
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer",
                  active
                    ? "bg-[#B7F34A] text-[#0B0F0E] font-semibold shadow-sm"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]",
                  collapsed && !isMobile && "justify-center px-2"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || isMobile) && (
                  <>
                    <span className="flex-1 truncate text-left">{item.label}</span>
                    {item.badge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          active
                            ? "bg-[#0B0F0E]/15 text-[#0B0F0E]"
                            : "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom slim footer (no direct cross-role portal switch) */}
      <div className="shrink-0 border-t border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 space-y-1.5">
        {(!collapsed || isMobile) && (
          <div className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2 text-[11px] flex items-center justify-between text-[var(--text-secondary)]">
            <span>India Region</span>
            <span className="font-semibold text-[var(--text-main)]">INR (₹) • IST</span>
          </div>
        )}
        <Link
          href="/"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)] transition-colors",
            collapsed && !isMobile && "justify-center"
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>FitFlow Public Website</span>}
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-primary)] text-[var(--text-main)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 border-r border-[var(--border-color)] bg-[var(--bg-secondary)] transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[74px]" : "w-64"
        )}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[var(--bg-secondary)] border-r border-[var(--border-color)] h-full">
            {renderNavContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-xl px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)]"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {onSearchChange && (
              <div className="relative hidden sm:block max-w-xs w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-secondary)]" />
                <input
                  type="search"
                  value={searchQuery ?? ""}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search members, invoices, plans..."
                  className="h-9 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] pl-9 pr-3 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/40"
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {headerRight}

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
              aria-label="Toggle dashboard light or dark theme"
              title="Toggle Light / Dark Mode"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileMenuOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-main)] cursor-pointer"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#B7F34A] text-[10px] font-bold text-[#0B0F0E]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-2 mb-2">
                    <span className="text-xs font-semibold text-[var(--text-main)]">Notifications</span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3 w-3" />
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          "rounded-xl p-2.5 text-xs border",
                          n.read
                            ? "border-transparent bg-[var(--bg-secondary)]/50 opacity-75"
                            : "border-[#B7F34A]/25 bg-[#B7F34A]/5"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-[var(--text-main)]">{n.title}</p>
                          <span className="text-[10px] text-[var(--text-secondary)] shrink-0">{n.time}</span>
                        </div>
                        <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Profile Pill & Dropdown List */}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                aria-expanded={profileMenuOpen}
                aria-label="Open profile menu"
                className="flex items-center gap-2.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-2.5 sm:px-3 py-1.5 hover:border-[#B7F34A]/60 transition-colors cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#B7F34A] text-xs font-bold text-[#0B0F0E]">
                  {getInitials(displayedName)}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <p className="text-xs font-semibold text-[var(--text-main)]">{displayedName}</p>
                  <p className="text-[10px] text-[var(--text-secondary)] max-w-[140px] truncate">{userTitle}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-secondary)] hidden sm:block" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl p-2 z-50">
                  {/* Profile header */}
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-3 mb-2 border border-[var(--border-color)]">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[var(--text-main)] truncate">{displayedName}</p>
                      <Badge variant="lime">{roleLabel}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5">{displayedEmail}</p>
                    <p className="text-[11px] text-[var(--text-secondary)] mt-1">
                      {profileForm.phone} • {profileForm.cityPin}
                    </p>
                  </div>

                  {/* Dropdown list actions */}
                  <div className="space-y-1 text-xs">
                    <button
                      type="button"
                      onClick={() => openProfileModal("personal")}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <User className="h-4 w-4 text-[#B7F34A]" />
                      <div className="text-left">
                        <p>My Personal Info & Profile</p>
                        <p className="text-[10px] text-[var(--text-secondary)]">Edit name, mobile, city & KYC/GSTIN</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => openProfileModal("updates")}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#65A8FF]" />
                      <div className="text-left">
                        <p>Profile Updates & Security</p>
                        <p className="text-[10px] text-[var(--text-secondary)]">Recent updates & WhatsApp alerts</p>
                      </div>
                    </button>

                    <div className="my-1.5 border-t border-[var(--border-color)]" />

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 text-[var(--text-secondary)]" />
                      <span>Sign Out</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSignOutAll}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 font-semibold text-[#F06464] hover:bg-[#F06464]/10 transition-colors cursor-pointer"
                    >
                      <Power className="h-4 w-4" />
                      <span>Sign Out of All Devices</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Personal Info & Updates Modal */}
      <Modal
        open={profileModalTab !== null}
        onClose={() => setProfileModalTab(null)}
        title={profileModalTab === "updates" ? "Profile Updates & Security" : "My Personal Information"}
        subtitle={`${roleLabel} • Changes apply to your current session`}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 rounded-xl bg-[var(--bg-secondary)] p-1 border border-[var(--border-color)]">
            <button
              type="button"
              onClick={() => setProfileModalTab("personal")}
              className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                profileModalTab === "personal"
                  ? "bg-[#B7F34A] text-[#0B0F0E]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Personal Information
            </button>
            <button
              type="button"
              onClick={() => setProfileModalTab("updates")}
              className={`rounded-lg py-2 text-xs font-semibold cursor-pointer ${
                profileModalTab === "updates"
                  ? "bg-[#B7F34A] text-[#0B0F0E]"
                  : "text-[var(--text-secondary)]"
              }`}
            >
              Updates & Security
            </button>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            {profileModalTab === "personal" ? (
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Full Name</label>
                  <Input
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm((p) => ({ ...p, fullName: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Email Address</label>
                  <Input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Mobile (+91)</label>
                  <Input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Club / Branch</label>
                  <Input
                    value={profileForm.clubBranch}
                    onChange={(e) => setProfileForm((p) => ({ ...p, clubBranch: e.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">City, State & PIN Code</label>
                  <Input
                    value={profileForm.cityPin}
                    onChange={(e) => setProfileForm((p) => ({ ...p, cityPin: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">PAN / GSTIN / KYC Ref</label>
                  <Input
                    value={profileForm.panOrGstin}
                    onChange={(e) => setProfileForm((p) => ({ ...p, panOrGstin: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Emergency Contact (+91)</label>
                  <Input
                    value={profileForm.emergencyContact}
                    onChange={(e) => setProfileForm((p) => ({ ...p, emergencyContact: e.target.value }))}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 text-xs space-y-1">
                  <p className="font-semibold text-[var(--text-main)]">Recent Profile & Session Status</p>
                  <p className="text-[var(--text-secondary)]">Last Updated: {profileForm.lastUpdated}</p>
                  <p className="text-[var(--text-secondary)]">
                    Authorized Role: <span className="text-[#B7F34A] font-medium">{session?.user.roles.join(", ")}</span>
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Preferred Language</label>
                  <Select
                    value={profileForm.language}
                    onChange={(e) => setProfileForm((p) => ({ ...p, language: e.target.value }))}
                  >
                    <option value="English (India)">English (India)</option>
                    <option value="Hindi + English (Hinglish)">Hindi + English (Hinglish)</option>
                  </Select>
                </div>
                <label className="flex items-center justify-between rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-3.5 cursor-pointer">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-main)]">WhatsApp & SMS Alerts</p>
                    <p className="text-[11px] text-[var(--text-secondary)]">Membership renewals, UPI receipts & session alerts</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={profileForm.whatsappAlerts}
                    onChange={(e) => setProfileForm((p) => ({ ...p, whatsappAlerts: e.target.checked }))}
                    className="h-4 w-4 accent-[#B7F34A]"
                  />
                </label>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-color)]">
              <button
                type="button"
                onClick={handleSignOutAll}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F06464] hover:underline cursor-pointer"
              >
                <Power className="h-3.5 w-3.5" /> Sign Out of All Devices
              </button>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={() => setProfileModalTab(null)}>
                  Cancel
                </Button>
                <Button type="submit">Save Updates</Button>
              </div>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
