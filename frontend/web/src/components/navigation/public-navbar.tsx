"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon, ArrowRight } from "lucide-react";
import { FitFlowLogo } from "@/components/shared/fitflow-logo";
import { Button } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";

const NAV_LINKS = [
  { label: "Home", href: "/", sectionId: "top" },
  { label: "Features", href: "/#features", sectionId: "features" },
  { label: "Solutions", href: "/#solutions", sectionId: "solutions" },
  { label: "For Gym Owners", href: "/#owners", sectionId: "owners" },
  { label: "For Members", href: "/#members", sectionId: "members" },
  { label: "Pricing", href: "/#pricing", sectionId: "pricing" },
  { label: "About Us", href: "/about", sectionId: "" },
  { label: "Contact", href: "/contact", sectionId: "" },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHashHref, setActiveHashHref] = useState<string>("/");
  const pathname = usePathname();
  const { theme, toggleTheme } = useApp();

  // Keep active nav indicator synced with clicks, URL hash, and scroll position on Home (/)
  useEffect(() => {
    if (pathname !== "/") return;

    const updateFromScroll = () => {
      if (window.scrollY < 180) {
        setActiveHashHref("/");
        return;
      }
      const sections = ["features", "solutions", "owners", "members", "pricing"] as const;
      let currentMatch = "/";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 160) {
          currentMatch = `/#${id}`;
        }
      }
      setActiveHashHref(currentMatch);
    };

    const onHashChange = () => {
      const h = window.location.hash;
      if (h) setActiveHashHref(`/${h}`);
      else updateFromScroll();
    };

    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);
    const initTimer = window.setTimeout(onHashChange, 0);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname]);

  const isNavItemActive = (item: (typeof NAV_LINKS)[number]) => {
    if (pathname === "/") {
      return activeHashHref === item.href;
    }
    if (item.href === "/#features" && pathname === "/features") return true;
    if (item.href === "/#pricing" && pathname === "/pricing") return true;
    return pathname === item.href;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)]/80 bg-[var(--bg-primary)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <FitFlowLogo href="/" />

        <nav className="hidden xl:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  if (item.href === "/" || item.href.startsWith("/#")) {
                    setActiveHashHref(item.href);
                  }
                }}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-sm font-medium transition-all whitespace-nowrap border",
                  active
                    ? "bg-[#B7F34A] text-[#0B0F0E] border-[#B7F34A] font-semibold shadow-sm"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Login
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">
              Get Started
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex md:hidden h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)]"
            aria-label="Toggle color theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-main)]"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden border-t border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const active = isNavItemActive(item);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => {
                      if (item.href === "/" || item.href.startsWith("/#")) {
                        setActiveHashHref(item.href);
                      }
                      setMobileOpen(false);
                    }}
                    className={cn(
                      "block rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "bg-[#B7F34A] text-[#0B0F0E] font-semibold"
                        : "text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-3 flex gap-2 border-t border-[var(--border-color)] mt-2">
                <Link href="/login" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link href="/register" className="flex-1" onClick={() => setMobileOpen(false)}>
                  <Button className="w-full">Get Started</Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
