import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";
import { AppProviders } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  title: "FitFlow — Your Gym. Your Fitness. Your Flow.",
  description:
    "Complete multi-gym management SaaS and connected fitness ecosystem for gym owners, reception teams, trainers, and members.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full antialiased" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[var(--bg-primary)] text-[var(--text-main)] selection:bg-[#B7F34A] selection:text-[#0B0F0E]"
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
