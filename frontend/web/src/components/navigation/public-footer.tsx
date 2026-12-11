import React from "react";
import Link from "next/link";
import { FitFlowLogo } from "@/components/shared/fitflow-logo";
import { Mail, MapPin, Phone, Globe, Share2, MessageSquare } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <FitFlowLogo href="/" size="md" showTagline />
            <p className="max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              FitFlow unifies multi-branch gym operations, reception workflows, personal
              training, and mobile member fitness experiences in one sleek platform.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { label: "Website", icon: Globe, href: "/" },
                { label: "Community", icon: Share2, href: "/about" },
                { label: "Support", icon: MessageSquare, href: "/contact" },
              ].map((social) => {
                const Icon = social.icon;
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[#B7F34A] hover:border-[#B7F34A]/40 transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-main)]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li><Link href="/" className="hover:text-[var(--text-main)]">Home</Link></li>
              <li><Link href="/features" className="hover:text-[var(--text-main)]">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-[var(--text-main)]">Pricing</Link></li>
              <li><Link href="/about" className="hover:text-[var(--text-main)]">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-[var(--text-main)]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-main)]">
              Workspaces
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <li><Link href="/dashboard/gym-owner" className="hover:text-[var(--text-main)]">Gym Owner Portal</Link></li>
              <li><Link href="/dashboard/reception" className="hover:text-[var(--text-main)]">Reception Desk</Link></li>
              <li><Link href="/dashboard/super-admin" className="hover:text-[var(--text-main)]">Super Admin SaaS</Link></li>
              <li><Link href="/#mobile-apps" className="hover:text-[var(--text-main)]">Member & Trainer Apps</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-main)]">
              Contact (Demo)
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2">
                <Mail className="h-4 w-4 text-[#B7F34A] shrink-0 mt-0.5" />
                <span>hello@fitflow.example</span>
              </li>
              <li className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#B7F34A] shrink-0 mt-0.5" />
                <span>+91 80 4123 4400</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#B7F34A] shrink-0 mt-0.5" />
                <span>Bengaluru, KA — Multi-City Demo Hub</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[var(--border-color)] pt-6 text-xs text-[var(--text-secondary)]">
          <p>© 2026 FitFlow Technologies (Frontend UI Showcase). Illustrative mock data.</p>
          <div className="flex items-center gap-6">
            <Link href="/about" className="hover:text-[var(--text-main)]">Privacy Policy</Link>
            <Link href="/about" className="hover:text-[var(--text-main)]">Terms & Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

