import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function FitFlowLogo({
  href = "/",
  size = "md",
  showTagline = false,
  forceLightText = false,
  className,
}: {
  href?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  forceLightText?: boolean;
  className?: string;
}) {
  const iconBox =
    size === "sm" ? "h-8 w-8 rounded-lg" : size === "lg" ? "h-11 w-11 rounded-xl" : "h-9 w-9 rounded-xl";
  const textSize =
    size === "sm" ? "text-base" : size === "lg" ? "text-2xl" : "text-lg";

  const content = (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center bg-[#B7F34A] text-[#0B0F0E] shadow-md shadow-[#B7F34A]/20",
          iconBox
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 17L10 7h9" />
          <path d="M8 13h7" />
          <circle cx="18.5" cy="16.5" r="2" fill="currentColor" stroke="none" />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-bold tracking-tight",
            forceLightText ? "text-[#F8FAF7]" : "text-[var(--text-main)]",
            textSize
          )}
        >
          Fit<span className="text-[#B7F34A]">Flow</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "text-[10px] font-medium tracking-wide mt-0.5",
              forceLightText ? "text-[#D4DCD6]" : "text-[var(--text-secondary)]"
            )}
          >
            Your Gym. Your Fitness. Your Flow.
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}

