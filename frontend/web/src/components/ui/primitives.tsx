"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      primary:
        "bg-[#B7F34A] text-[#0B0F0E] hover:bg-[#8DDC43] font-semibold shadow-sm shadow-[#B7F34A]/15",
      secondary:
        "bg-[var(--bg-elevated)] text-[var(--text-main)] hover:bg-[var(--border-color)] border border-[var(--border-color)]",
      outline:
        "bg-transparent text-[var(--text-main)] border border-[var(--border-color)] hover:border-[#B7F34A]/60 hover:bg-[var(--bg-elevated)]",
      ghost:
        "bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]",
      danger:
        "bg-[#F06464]/15 text-[#F06464] border border-[#F06464]/30 hover:bg-[#F06464]/25",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      sm: "h-8 px-3 text-xs rounded-lg gap-1.5",
      md: "h-10 px-4 text-sm rounded-xl gap-2",
      lg: "h-12 px-6 text-base rounded-xl gap-2.5",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none active:scale-[0.99]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] transition-colors",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
  className,
}: {
  children: React.ReactNode;
  variant?: "default" | "lime" | "success" | "warning" | "error" | "info";
  className?: string;
}) {
  const styles = {
    default: "bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-color)]",
    lime: "bg-[#B7F34A]/15 text-[var(--accent-text)] border-[#B7F34A]/35",
    success: "bg-[#39C977]/15 text-[var(--status-success)] border-[#39C977]/30",
    warning: "bg-[#F5B942]/15 text-[var(--status-warning)] border-[#F5B942]/30",
    error: "bg-[#F06464]/15 text-[var(--status-error)] border-[#F06464]/30",
    info: "bg-[#65A8FF]/15 text-[var(--status-info)] border-[#65A8FF]/30",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/40 focus:border-[#B7F34A] transition-all",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      "h-10 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 text-sm text-[var(--text-main)] focus:outline-none focus:ring-2 focus:ring-[#B7F34A]/40 focus:border-[#B7F34A] transition-all",
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = "Select";

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={cn(
          "w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col",
          maxWidth
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-color)] px-6 py-4">
          <div>
            <h3 id="modal-title" className="text-lg font-semibold text-[var(--text-main)]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  deltaType = "positive",
  icon: Icon,
  hint,
}: {
  label: string;
  value: string;
  delta?: string;
  deltaType?: "positive" | "warning" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
}) {
  return (
    <Card className="p-5 hover:border-[#B7F34A]/35 transition-all">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-main)]">
            {value}
          </p>
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#B7F34A]/15 text-[var(--accent-text)] border border-[#B7F34A]/25">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {(delta || hint) && (
        <div className="mt-3 flex items-center gap-2 text-xs">
          {delta && (
            <span
              className={cn(
                "font-semibold",
                deltaType === "positive" && "text-[var(--status-success)]",
                deltaType === "warning" && "text-[var(--status-warning)]",
                deltaType === "neutral" && "text-[var(--text-secondary)]"
              )}
            >
              {delta}
            </span>
          )}
          {hint && <span className="text-[var(--text-secondary)]">{hint}</span>}
        </div>
      )}
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)]/50 px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#B7F34A]/15 text-[var(--accent-text)] mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-base font-semibold text-[var(--text-main)]">{title}</h4>
      <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

