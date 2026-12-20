import type { ResearchStatus } from "@/lib/laundry";

export type StampTone = "cobalt" | "leaf" | "stamp" | "ink" | "muted";

export const RESEARCH_STATUS_META: Record<ResearchStatus, { label: string; tone: StampTone }> = {
  planned: { label: "Planned", tone: "cobalt" },
  in_progress: { label: "In progress", tone: "stamp" },
  completed: { label: "Completed", tone: "leaf" },
  archived: { label: "Archived", tone: "muted" },
};

export const RESEARCH_TYPE_STATUS_META: Record<string, { label: string; tone: StampTone }> = {
  available: { label: "Available now", tone: "leaf" },
  planned: { label: "In the roadmap", tone: "muted" },
};

export function getResearchStatusMeta(status: string): { label: string; tone: StampTone } {
  return RESEARCH_STATUS_META[status as ResearchStatus] ?? { label: status, tone: "muted" };
}

export function getResearchTypeStatusMeta(status: string): { label: string; tone: StampTone } {
  return RESEARCH_TYPE_STATUS_META[status] ?? { label: status, tone: "muted" };
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function formatDashboardDate(value: string): string {
  if (!value) return "Not started";
  const parsed = new Date(value.replace(" ", "T") + (value.includes("Z") ? "" : "Z"));
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function saveStateLabel(saving: boolean, dirty: boolean): string {
  if (saving) return "Saving...";
  return dirty ? "Save changes" : "All changes saved";
}
