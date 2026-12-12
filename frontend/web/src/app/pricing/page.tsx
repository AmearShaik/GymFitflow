"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { PublicFooter } from "@/components/navigation/public-footer";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { SAAS_PLANS } from "@/mock-data/platform-data";
import { Check } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

export default function PricingPage() {
  const [yearly, setYearly] = useState(true);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("plan-growth");

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="lime">Illustrative & Configurable Pricing</Badge>
          <h1 className="mt-3 text-4xl font-extrabold text-[var(--text-main)]">
            Flexible plans for single studios to multi-city franchises.
          </h1>
          <p className="mt-3 text-sm text-[var(--text-secondary)]">
            All figures below are illustrative demo values designed to showcase SaaS plan structure.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--border-color)] bg-[var(--bg-card)] p-1">
            <button
              type="button"
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer",
                !yearly ? "bg-[#B7F34A] text-[#0B0F0E]" : "text-[var(--text-secondary)]"
              )}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer",
                yearly ? "bg-[#B7F34A] text-[#0B0F0E]" : "text-[var(--text-secondary)]"
              )}
            >
              Yearly
            </button>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {SAAS_PLANS.map((plan) => {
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
                    ? "border-[#B7F34A] ring-2 ring-[#B7F34A]/50 shadow-xl shadow-[#B7F34A]/10"
                    : "hover:border-[#B7F34A]/45"
                )}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-[var(--text-main)]">{plan.name}</h2>
                    {isSelected ? (
                      <Badge variant="lime" className="bg-[#B7F34A] text-[#0B0F0E] border-[#B7F34A]">
                        Selected
                      </Badge>
                    ) : (
                      plan.recommended && <Badge variant="lime">Recommended</Badge>
                    )}
                  </div>
                  <p className="mt-2 text-xs text-[var(--text-secondary)]">{plan.tagline}</p>
                  <p className="mt-5 text-3xl font-extrabold text-[var(--text-main)]">
                    {formatCurrency(yearly ? plan.yearlyPrice : plan.monthlyPrice)}
                    <span className="text-xs font-normal text-[var(--text-secondary)]"> /mo</span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--accent-text)] font-medium">
                    {plan.maxBranches} • {plan.maxMembers}
                  </p>
                  <ul className="mt-5 space-y-2 border-t border-[var(--border-color)] pt-4">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                        <Check className="h-3.5 w-3.5 text-[var(--accent-text)] shrink-0 mt-0.5" />
                        <span>{f}</span>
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
      </main>
      <PublicFooter />
    </div>
  );
}

