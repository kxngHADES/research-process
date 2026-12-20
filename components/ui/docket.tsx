import Link from "next/link";
import type { ReactNode } from "react";

import { clampPercent, type StampTone } from "@/lib/research-view";
import { cn } from "@/lib/utils";

export const toneClasses: Record<StampTone, string> = {
  cobalt: "border-cobalt/35 bg-cobalt/[0.06] text-cobalt",
  leaf: "border-leaf/40 bg-leaf/[0.06] text-leaf",
  stamp: "border-stamp/40 bg-stamp/[0.06] text-stamp",
  ink: "border-ink/25 bg-paper text-ink",
  muted: "border-rule bg-paper text-ink/55",
};

export function Stamp({
  tone = "muted",
  children,
  dot = true,
  className,
}: {
  tone?: StampTone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em]",
        toneClasses[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export const buttonClass = {
  primary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cobalt disabled:cursor-not-allowed disabled:opacity-50",
  cobalt:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-cobalt px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50",
  secondary:
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink/20 bg-sheet px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/50 hover:bg-paper",
  small:
    "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-ink/20 bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt sm:min-h-9",
  danger:
    "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-stamp/35 bg-sheet px-3 py-1.5 text-xs font-medium text-stamp transition-colors hover:bg-stamp hover:text-white sm:min-h-9",
  icon:
    "inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-sheet text-ink/45 transition-colors hover:border-stamp hover:text-stamp sm:h-9 sm:w-9",
};

export function ActionLink({
  href,
  children,
  variant = "secondary",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "cobalt" | "secondary";
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonClass[variant], className)}>
      {children}
    </Link>
  );
}

export function ProgressRule({
  value,
  tone = "cobalt",
  label,
  className,
}: {
  value: number;
  tone?: "cobalt" | "leaf";
  label: string;
  className?: string;
}) {
  const percent = clampPercent(value);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("h-2 overflow-hidden rounded-sm border border-rule bg-paper", className)}
    >
      <div
        className={cn(
          "h-full transition-[width] duration-500",
          tone === "leaf" ? "bg-leaf" : "bg-cobalt",
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

export function PaperSheet({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-rule bg-sheet shadow-[3px_3px_0_0_#E1E7E9]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function DocketStrip({
  code,
  label,
  tone = "ink",
  className,
}: {
  code: string;
  label: string;
  tone?: "ink" | "leaf" | "stamp";
  className?: string;
}) {
  const toneClass =
    tone === "leaf" ? "text-leaf" : tone === "stamp" ? "text-stamp" : "text-cobalt";
  return (
    <div
      className={cn(
        "flex items-center gap-2 border-b border-rule bg-paper px-4 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-ink/50 lg:flex-col lg:border-r lg:border-b-0 lg:px-2 lg:py-4",
        className,
      )}
    >
      <span className={toneClass}>{code}</span>
      <span className="h-px flex-1 bg-rule lg:h-auto lg:w-px" aria-hidden="true" />
      <span className="lg:[writing-mode:vertical-rl] lg:rotate-180">{label}</span>
    </div>
  );
}
