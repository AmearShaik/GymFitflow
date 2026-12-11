import Link from "next/link";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { PublicFooter } from "@/components/navigation/public-footer";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { DashboardShowcase } from "@/components/landing/dashboard-showcase";
import { ArrowRight, QrCode, Users, CreditCard, Dumbbell, Apple, Building2 } from "lucide-react";

export default function FeaturesPage() {
  const pillars = [
    {
      title: "Operations & Multi-Branch Control",
      desc: "Compare active members, live capacity, gate status, and monthly collections across every club.",
      icon: Building2,
    },
    {
      title: "Fast Reception & QR Access",
      desc: "Instant member search, walk-in registration, simulated QR scan check-ins, and cash closing.",
      icon: QrCode,
    },
    {
      title: "Memberships & Billing",
      desc: "Plan categories, upgrades, freezes, renewal alerts, and instant invoice previews.",
      icon: CreditCard,
    },
    {
      title: "Workout & Nutrition Ecosystem",
      desc: "Exercise library, multi-week routines, macro diet builders, and progress tracking.",
      icon: Dumbbell,
    },
    {
      title: "Trainer & Staff Management",
      desc: "Assign coaches to clients, manage shifts, and calculate monthly PT commissions.",
      icon: Users,
    },
    {
      title: "Member & Trainer Mobile Apps",
      desc: "Dedicated Flutter experiences keeping members engaged inside and outside the gym.",
      icon: Apple,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-2xl">
          <Badge variant="lime">Platform Features</Badge>
          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[var(--text-main)]">
            Built for high-performing gyms and connected members.
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Explore the core pillars powering FitFlow&apos;s web portals and mobile apps.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <Card key={p.title} className="p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#B7F34A]/15 text-[var(--accent-text)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[var(--text-main)]">{p.title}</h2>
                <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">{p.desc}</p>
              </Card>
            );
          })}
        </div>

        <DashboardShowcase />

        <div className="flex justify-center">
          <Link href="/dashboard/gym-owner">
            <Button size="lg">
              Try Interactive Owner Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

