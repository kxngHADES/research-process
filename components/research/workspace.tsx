"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  FileText,
  FlaskConical,
  LoaderCircle,
  MapPin,
  Save,
  TriangleExclamationPoint,
} from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { ActionLink, buttonClass, PaperSheet, ProgressRule, Stamp } from "@/components/ui/docket";
import { AdvertisingSection } from "@/components/research/advertising-section";
import { AnalysisSection } from "@/components/research/analysis-section";
import { PlanSection } from "@/components/research/plan-section";
import { ReportSection } from "@/components/research/report-section";
import { SolutionsSection } from "@/components/research/solutions-section";
import { SystemsSection } from "@/components/research/systems-section";
import { WorkflowSection } from "@/components/research/workflow-section";
import {
  computeLaundryStats,
  type LaundryResearch,
  type ResearchStatus,
} from "@/lib/laundry";
import { getResearchStatusMeta, saveStateLabel } from "@/lib/research-view";
import type { SessionUser } from "@/lib/session-core";
import { cn } from "@/lib/utils";

interface SectionTab {
  id: string;
  label: string;
  number: string;
}

const SECTION_TABS: SectionTab[] = [
  { id: "plan", label: "Plan & profile", number: "01" },
  { id: "systems", label: "Systems", number: "02" },
  { id: "workflow", label: "Workflow", number: "03" },
  { id: "analysis", label: "Analysis", number: "04" },
  { id: "solutions", label: "Solutions", number: "05" },
  { id: "advertising", label: "Advertising", number: "06" },
  { id: "report", label: "Report", number: "07" },
];

const STATUS_OPTIONS: { value: ResearchStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "archived", label: "Archived" },
];

async function fetchResearchData(slug: string): Promise<LaundryResearch> {
  const response = await fetch(`/api/researches/${encodeURIComponent(slug)}`, {
    cache: "no-store",
  });
  let payload: LaundryResearch | { error?: string };
  try {
    payload = (await response.json()) as LaundryResearch | { error?: string };
  } catch {
    payload = {};
  }
  if (!response.ok) {
    throw new Error(("error" in payload && payload.error) || "Unable to load the research.");
  }
  return payload as LaundryResearch;
}

export function ResearchWorkspace({ slug, user }: { slug: string; user: SessionUser }) {
  const [draft, setDraft] = useState<LaundryResearch | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState("plan");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const loaded = await fetchResearchData(slug);
      setDraft({ ...loaded, stats: computeLaundryStats(loaded) });
      setDirty(false);
      setSavedNotice(null);
      setSaveError(null);
      setLoadError(null);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Unable to load the research.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    let cancelled = false;
    fetchResearchData(slug)
      .then((loaded) => {
        if (cancelled) return;
        setDraft({ ...loaded, stats: computeLaundryStats(loaded) });
        setDirty(false);
        setSavedNotice(null);
        setSaveError(null);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : "Unable to load the research.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const update = useCallback((updater: (prev: LaundryResearch) => LaundryResearch) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      return { ...next, stats: computeLaundryStats(next) };
    });
    setDirty(true);
    setSavedNotice(null);
    setSaveError(null);
  }, []);

  const save = useCallback(async () => {
    if (!draft || saving) return;
    setSaving(true);
    setSaveError(null);
    setSavedNotice(null);
    try {
      const response = await fetch(`/api/researches/${encodeURIComponent(slug)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      let payload: LaundryResearch | { error?: string };
      try {
        payload = (await response.json()) as LaundryResearch | { error?: string };
      } catch {
        payload = {};
      }
      if (!response.ok) {
        throw new Error(("error" in payload && payload.error) || "Unable to save changes.");
      }
      const saved = payload as LaundryResearch;
      setDraft({ ...saved, stats: computeLaundryStats(saved) });
      setDirty(false);
      setSavedNotice(
        `Saved at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
      );
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }, [draft, saving, slug]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [save]);

  useEffect(() => {
    if (!dirty) return;
    function handleBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);


  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-paper text-ink">
        <SiteHeader user={user} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-12 sm:px-8">
          <div className="h-4 w-40 animate-pulse rounded-sm bg-[#E0E7E5]" />
          <div className="mt-6 h-12 w-2/3 animate-pulse rounded-md bg-[#E0E7E5]" />
          <div className="mt-4 h-4 w-1/2 animate-pulse rounded-sm bg-[#E7ECEA]" />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            <div className="h-64 animate-pulse rounded-lg border border-rule bg-[#E7ECEA] lg:col-span-2" />
            <div className="h-64 animate-pulse rounded-lg border border-rule bg-[#E7ECEA]" />
          </div>
        </main>
      </div>
    );
  }

  if (loadError || !draft) {
    return (
      <div className="flex min-h-screen flex-col bg-paper text-ink">
        <SiteHeader user={user} />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-5 py-20">
          <PaperSheet className="w-full p-7 text-center sm:p-9">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-stamp/35 bg-stamp/[0.06] text-stamp">
              <TriangleExclamationPoint className="h-5 w-5" />
            </span>
            <p className="mt-5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-stamp">
              Workspace unavailable
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-[-0.03em] text-ink">
              Research workspace unavailable
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/60">
              {loadError ?? "The research could not be found."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  void load();
                }}
                className={buttonClass.primary}
              >
                Try again
              </button>
              <ActionLink href="/" variant="secondary">
                <ArrowLeft className="h-4 w-4" />
                Back to dashboard
              </ActionLink>
            </div>
          </PaperSheet>
        </main>
      </div>
    );
  }

  const { research, stats } = draft;
  const status = getResearchStatusMeta(research.status);
  const saveLabel = saveStateLabel(saving, dirty);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader user={user} />

      <section className="border-b border-rule bg-sheet">
        <div className="mx-auto w-full max-w-7xl px-5 pb-8 pt-5 sm:px-8 sm:pb-10">
          <div className="flex flex-col gap-3 border-b border-rule pb-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/50 transition-colors hover:text-cobalt"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Dashboard
              <span className="text-ink/25">/</span>
              <span className="text-ink/75">Research workspace</span>
            </Link>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              <div className="min-h-4 font-mono text-[10px] uppercase tracking-[0.08em]">
                {saveError ? (
                  <span className="text-stamp" role="alert">
                    {saveError}
                  </span>
                ) : dirty ? (
                  <span className="text-stamp">Unsaved changes · Ctrl/⌘ + S</span>
                ) : savedNotice ? (
                  <span className="text-leaf" role="status">
                    {savedNotice}
                  </span>
                ) : (
                  <span className="text-ink/40">Saved to Cloudflare D1</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => void save()}
                disabled={saving || !dirty}
                className={cn(
                  "inline-flex min-h-10 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-colors",
                  dirty
                    ? "bg-ink text-white hover:bg-cobalt"
                    : "cursor-default border border-rule bg-paper text-ink/35",
                  saving && "opacity-70",
                )}
              >
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saveLabel}
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.85fr)] lg:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Stamp tone={status.tone}>{status.label}</Stamp>
                {draft.type ? <Stamp dot={false}>{draft.type.name}</Stamp> : null}
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/50">
                  <MapPin className="h-3.5 w-3.5" />
                  {research.location || "Location to confirm"}
                </span>
              </div>

              <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-ink sm:text-5xl">
                {research.title}
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-ink/65 sm:text-[15px]">{research.summary}</p>

              {research.templateFile ? (
                <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink/45">
                  <FileText className="h-3.5 w-3.5" />
                  {research.templateFile}
                </p>
              ) : null}
            </div>

            <div className="border-t border-rule pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink/45">
                    Research progress
                  </p>
                  <p className="mt-1 font-display text-5xl font-semibold leading-none tracking-[-0.05em] text-ink">
                    {stats.progress}%
                  </p>
                </div>
                <label className="flex flex-col items-end gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink/45">
                  Project status
                  <select
                    aria-label="Project status"
                    value={research.status}
                    onChange={(event) =>
                      update((prev) => ({
                        ...prev,
                        research: { ...prev.research, status: event.target.value as ResearchStatus },
                      }))
                    }
                    className="min-h-10 rounded-md border border-rule bg-sheet px-2.5 py-1.5 font-sans text-xs normal-case tracking-normal text-ink outline-none focus:border-cobalt focus:ring-2 focus:ring-cobalt/15"
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <ProgressRule
                value={stats.progress}
                tone={stats.progress >= 100 ? "leaf" : "cobalt"}
                label="Research progress"
                className="mt-4"
              />
              <dl className="mt-4 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-rule bg-rule text-xs">
                {[
                  ["Checklist", `${stats.checklistDone}/${stats.checklistTotal}`],
                  ["Stages mapped", `${stats.stagesMapped}/${stats.stagesTotal}`],
                  ["Problems logged", `${stats.problemsLogged}`],
                  ["Questions", `${stats.questionsAnswered}/${stats.questionsTotal}`],
                ].map(([label, value]) => (
                  <div key={label} className="bg-paper px-3 py-2.5">
                    <dt className="text-ink/45">{label}</dt>
                    <dd className="mt-0.5 font-mono font-medium text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8">
        <aside className="sticky top-16 z-30 -mx-5 min-w-0 border-y border-rule bg-paper px-5 py-3 sm:-mx-8 sm:px-8 lg:static lg:z-auto lg:mx-0 lg:self-start lg:border-0 lg:bg-transparent lg:p-0">
          <div className="lg:sticky lg:top-24">
            <p className="hidden font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink/40 lg:block">
              Section index
            </p>
            <div
              role="tablist"
              aria-label="Research sections"
              className="flex gap-1 overflow-x-auto lg:mt-3 lg:flex-col lg:gap-0 lg:overflow-visible"
            >
              {SECTION_TABS.map((item) => {
                const active = item.id === tab;
                return (
                  <button
                    key={item.id}
                    id={`section-tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`section-panel-${item.id}`}
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "relative flex min-h-11 shrink-0 items-center gap-2.5 border-b-2 border-transparent px-3 py-2 text-left font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-ink/50 transition-colors hover:text-ink lg:w-full lg:border-b-0 lg:border-l-2 lg:border-l-transparent lg:px-4 lg:py-2.5",
                      active &&
                        "border-b-cobalt bg-cobalt/[0.06] text-ink lg:border-b-transparent lg:border-l-cobalt",
                    )}
                  >
                    <span className={active ? "text-cobalt" : "text-ink/30"}>{item.number}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 hidden border-t border-rule pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/35 lg:block">
              <p>ASG STUDIOS</p>
              <p className="mt-1 text-cobalt">Case file / {String(research.id).padStart(2, "0")}</p>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <motion.div
            key={tab}
            id={`section-panel-${tab}`}
            role="tabpanel"
            aria-labelledby={`section-tab-${tab}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {tab === "plan" ? <PlanSection draft={draft} update={update} /> : null}
            {tab === "systems" ? <SystemsSection draft={draft} update={update} /> : null}
            {tab === "workflow" ? <WorkflowSection draft={draft} update={update} /> : null}
            {tab === "analysis" ? <AnalysisSection draft={draft} update={update} /> : null}
            {tab === "solutions" ? <SolutionsSection draft={draft} update={update} /> : null}
            {tab === "advertising" ? <AdvertisingSection draft={draft} update={update} /> : null}
            {tab === "report" ? <ReportSection draft={draft} update={update} /> : null}
          </motion.div>
        </main>
      </div>

      <footer className="border-t border-rule bg-sheet">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.12em] text-ink/50 sm:flex-row sm:px-8">
          <span className="inline-flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-cobalt" />
            ASG STUDIOS · Research Process
          </span>
          <span>Observe before recommending · Measure before claiming</span>
        </div>
      </footer>
    </div>
  );
}
