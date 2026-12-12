import Image from "next/image";
import Link from "next/link";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { PublicFooter } from "@/components/navigation/public-footer";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Badge variant="lime">About FitFlow</Badge>
            <h1 className="text-4xl font-extrabold tracking-tight text-[var(--text-main)]">
              Unifying gym operations and human performance.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              FitFlow was architected as a complete multi-gym management SaaS and connected mobile
              fitness ecosystem. Instead of juggling disconnected billing spreadsheets, turnstile
              scripts, and coaching PDFs, owners, front-desk staff, trainers, and members share one
              cohesive design system.
            </p>
            <Link href="/login?portal=gym_owner" className="inline-block pt-2">
              <Button>
                Explore Live Workspace <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[var(--border-color)]">
              <Image
                src="/images/gym-interior.jpg"
                alt="FitFlow partner gym architectural interior"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            { title: "Operational Speed", desc: "Reception teams check members in, collect renewals, and reconcile cash in seconds." },
            { title: "Coach-First Workflows", desc: "Trainers program progressive workouts, track macro diets, and manage PT schedules." },
            { title: "Member Delight", desc: "A dark-mode mobile experience with dynamic QR passes, live occupancy, and progress logs." },
          ].map((v) => (
            <Card key={v.title} className="p-6">
              <h2 className="text-base font-bold text-[var(--text-main)]">{v.title}</h2>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">{v.desc}</p>
            </Card>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

