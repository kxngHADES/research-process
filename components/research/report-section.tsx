"use client";

import { Check, ClipboardCheck, FileText, Flag, ScrollText } from "lucide-react";

import {
  CheckRow,
  GuidancePanel,
  LabeledInput,
  LabeledTextarea,
  Panel,
} from "@/components/research/ui";
import {
  REPORT_OUTLINE,
  RESEARCH_PRINCIPLES,
  type Conclusions,
  type LaundryResearch,
} from "@/lib/laundry";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

export function ReportSection({ draft, update }: SectionProps) {
  const doneCount = draft.checklist.filter((item) => item.done).length;
  const percent =
    draft.checklist.length > 0 ? Math.round((doneCount / draft.checklist.length) * 100) : 0;

  function setConclusion<K extends keyof Conclusions>(key: K, value: Conclusions[K]) {
    update((prev) => ({
      ...prev,
      conclusions: { ...prev.conclusions, [key]: value },
    }));
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <Panel
          eyebrow="Part 6 · §21 Findings report structure"
          title="Final research report outline"
          subtitle="Use this structure when writing the final report from the evidence captured across the workspace."
          icon={<ScrollText className="h-4 w-4" />}
        >
          <ol className="space-y-2.5">
            {REPORT_OUTLINE.map((item, index) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-6 text-ink/75">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-rule bg-paper font-mono text-[10px] font-medium text-cobalt">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </Panel>

        <Panel
          eyebrow="Part 6 · §22 Research quality checklist"
          title="Evidence quality gates"
          subtitle="Tick each item only when the evidence exists in this workspace."
          icon={<ClipboardCheck className="h-4 w-4" />}
          action={
            <span className="shrink-0 rounded-md border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink/55">
              {doneCount}/{draft.checklist.length} · {percent}%
            </span>
          }
        >
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-rule/60">
            <div
              className="h-full rounded-full bg-leaf transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="space-y-2">
            {draft.checklist.map((item) => (
              <CheckRow
                key={item.id}
                checked={item.done}
                onChange={(checked) =>
                  update((prev) => ({
                    ...prev,
                    checklist: prev.checklist.map((row) =>
                      row.id === item.id ? { ...row, done: checked } : row,
                    ),
                  }))
                }
                className="p-3 text-xs leading-5"
              >
                <span className={item.done ? "text-ink/45 line-through decoration-leaf/50" : ""}>{item.item}</span>
              </CheckRow>
            ))}
          </div>
        </Panel>
      </div>

      <Panel
        eyebrow="Part 6 · §23 Final conclusions and next steps"
        title="Close the research loop"
        subtitle="Summarise the three most important findings, what still needs validation, and agreed follow-up."
        icon={<Flag className="h-4 w-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <LabeledTextarea
            label="Most important finding 1"
            value={draft.conclusions.finding1}
            onChange={(value) => setConclusion("finding1", value)}
            placeholder="Evidence-backed finding"
            rows={2}
          />
          <LabeledTextarea
            label="Most important finding 2"
            value={draft.conclusions.finding2}
            onChange={(value) => setConclusion("finding2", value)}
            placeholder="Evidence-backed finding"
            rows={2}
          />
          <LabeledTextarea
            label="Most important finding 3"
            value={draft.conclusions.finding3}
            onChange={(value) => setConclusion("finding3", value)}
            placeholder="Evidence-backed finding"
            rows={2}
          />
          <LabeledTextarea
            label="Problems requiring further validation"
            value={draft.conclusions.problemsToValidate}
            onChange={(value) => setConclusion("problemsToValidate", value)}
            placeholder="Reference problem IDs and what needs confirming"
            rows={2}
          />
          <LabeledTextarea
            className="sm:col-span-2"
            label="Recommended next actions"
            value={draft.conclusions.nextActions}
            onChange={(value) => setConclusion("nextActions", value)}
            placeholder="What should ASG STUDIOS or the business do next?"
            rows={3}
          />
          <LabeledInput
            label="Follow-up owner / contact and agreed date"
            value={draft.conclusions.followUpContact}
            onChange={(value) => setConclusion("followUpContact", value)}
            placeholder="Name, role and agreed follow-up"
          />
          <LabeledInput
            label="Follow-up date"
            type="date"
            value={draft.conclusions.followUpDate}
            onChange={(value) => setConclusion("followUpDate", value)}
          />
        </div>
      </Panel>

      <Panel
        eyebrow="Research principles"
        title="ASG STUDIOS research principles"
        icon={<FileText className="h-4 w-4" />}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RESEARCH_PRINCIPLES.map((principle) => (
            <div key={principle.title} className="rounded-lg border border-rule bg-paper p-4">
              <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-leaf/25 bg-leaf/[0.06] text-leaf">
                <Check className="h-3.5 w-3.5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-ink">{principle.title}</p>
              <p className="mt-1 text-xs leading-5 text-ink/55">{principle.detail}</p>
            </div>
          ))}
        </div>
        <GuidancePanel title="ASG STUDIOS" className="mt-4">
          Technology that works for your business.
        </GuidancePanel>
      </Panel>
    </div>
  );
}
