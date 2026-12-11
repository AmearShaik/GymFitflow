"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { PublicNavbar } from "@/components/navigation/public-navbar";
import { PublicFooter } from "@/components/navigation/public-footer";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/theme-provider";
import { Mail, MapPin, Phone, Send } from "lucide-react";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Enter a valid email address"),
  gymName: z.string().min(2, "Enter your gym or studio name"),
  branches: z.string().min(1, "Select branch count"),
  message: z.string().min(10, "Tell us briefly about your gym goals"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const { showToast } = useApp();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { branches: "1-3 Branches" },
  });

  const onSubmit = (data: ContactFormValues) => {
    showToast({
      title: "Demo inquiry recorded (Frontend Simulation)",
      description: `Thank you, ${data.name}. No backend email was sent in this frontend showcase.`,
      variant: "success",
    });
    reset();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-primary)]">
      <PublicNavbar />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <Badge variant="lime">Contact Us</Badge>
            <h1 className="text-4xl font-extrabold text-[var(--text-main)]">
              Let&apos;s plan your gym&apos;s digital flow.
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Reach out for a guided product walkthrough or multi-branch onboarding questions.
              Submissions here are simulated on the frontend.
            </p>
            <div className="space-y-3 pt-2 text-sm text-[var(--text-secondary)]">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#B7F34A]" />
                <span>hello@fitflow.example</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#B7F34A]" />
                <span>+91 80 4123 4400</span>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-[#B7F34A]" />
                <span>Bengaluru, India (Illustrative HQ)</span>
              </div>
            </div>
          </div>

          <Card className="lg:col-span-7 p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
                  <Input {...register("name")} placeholder="Karthik Subramanian" className="mt-1.5" />
                  {errors.name && <p className="mt-1 text-xs text-[#F06464]">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Work Email</label>
                  <Input {...register("email")} placeholder="karthik@vajrafitness.in" className="mt-1.5" />
                  {errors.email && <p className="mt-1 text-xs text-[#F06464]">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Gym / Brand Name</label>
                  <Input {...register("gymName")} placeholder="Vajra Fitness Club" className="mt-1.5" />
                  {errors.gymName && <p className="mt-1 text-xs text-[#F06464]">{errors.gymName.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-medium text-[var(--text-secondary)]">Branches</label>
                  <select
                    {...register("branches")}
                    className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 text-sm text-[var(--text-main)]"
                  >
                    <option value="1 Branch">1 Branch</option>
                    <option value="1-3 Branches">1–3 Branches</option>
                    <option value="4-10 Branches">4–10 Branches</option>
                    <option value="10+ Enterprise">10+ Enterprise</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)]">How can we help?</label>
                <textarea
                  {...register("message")}
                  rows={4}
                  placeholder="Tell us about your member count, QR gate setup, or trainer workflows..."
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/40"
                />
                {errors.message && <p className="mt-1 text-xs text-[#F06464]">{errors.message.message}</p>}
              </div>

              <Button type="submit" disabled={isSubmitting} className="w-full sm:w-auto">
                <Send className="h-4 w-4" />
                Submit Demo Request
              </Button>
            </form>
          </Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

