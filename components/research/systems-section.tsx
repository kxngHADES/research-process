"use client";

import { Cpu, HelpCircle, NotebookPen, ShieldAlert } from "lucide-react";

import { LabeledInput, LabeledTextarea, Panel, QuestionList } from "@/components/research/ui";
import {
  NOTE_LABELS,
  type LaundryResearch,
  type NoteSection,
  type SystemRow,
} from "@/lib/laundry";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

export function SystemsSection({ draft, update }: SectionProps) {
  function setSystem<K extends keyof SystemRow>(id: number, key: K, value: SystemRow[K]) {
    update((prev) => ({
      ...prev,
      systems: prev.systems.map((system) => (system.id === id ? { ...system, [key]: value } : system)),
    }));
  }

  function setAnswer(id: number, answer: string) {
    update((prev) => ({
      ...prev,
      questions: prev.questions.map((question) =>
        question.id === id ? { ...question, answer } : question,
      ),
    }));
  }

  function setNote(section: NoteSection, body: string) {
    update((prev) => ({ ...prev, notes: { ...prev.notes, [section]: body } }));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-r-md border-l-2 border-stamp bg-stamp/[0.035] px-4 py-3.5 text-sm leading-6 text-ink/70">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-stamp" />
        <p>
          The business already has a POS and CRM. Do not assume these systems need replacing.
          Establish what they currently do, what they do not do, how they connect and whether they
          can integrate with other tools.
        </p>
      </div>

      <Panel
        eyebrow="Part 2 · §7 Existing technology assessment"
        title="Systems and tools inventory"
        subtitle="Record what each tool is used for, who uses it, and any limitations or open questions."
        icon={<Cpu className="h-4 w-4" />}
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          {draft.systems.map((system) => (
            <div
              key={system.id}
              className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-ink/25"
            >
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="rounded-sm border border-rule bg-sheet px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-cobalt">
                  {system.systemType}
                </span>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <LabeledInput
                  label="System / application name"
                  value={system.name}
                  onChange={(value) => setSystem(system.id, "name", value)}
                  placeholder="To confirm"
                />
                <LabeledInput
                  label="Who uses it"
                  value={system.usedBy}
                  onChange={(value) => setSystem(system.id, "usedBy", value)}
                  placeholder="Role / person"
                />
                <LabeledTextarea
                  className="sm:col-span-2"
                  label="What it is used for"
                  value={system.usedFor}
                  onChange={(value) => setSystem(system.id, "usedFor", value)}
                  rows={2}
                  placeholder="Current use in daily operations"
                />
                <LabeledTextarea
                  className="sm:col-span-2"
                  label="Limitations / questions"
                  value={system.limitations}
                  onChange={(value) => setSystem(system.id, "limitations", value)}
                  rows={2}
                  placeholder="What it does not do, or what needs confirming"
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 2 · §7 Technology questions"
        title="Technology interview questions"
        subtitle="Ask open questions and record what was verified. Do not recommend replacements yet."
        icon={<HelpCircle className="h-4 w-4" />}
      >
        <QuestionList
          questions={draft.questions}
          section="technology"
          onAnswerChange={(id, answer) => setAnswer(id, answer)}
        />
      </Panel>

      <Panel
        eyebrow="Part 2 · §7 Notes"
        title="Technology notes"
        subtitle="Keep confirmed capability separate from possible integration ideas."
        icon={<NotebookPen className="h-4 w-4" />}
      >
        <div className="grid gap-4">
          <LabeledTextarea
            label={NOTE_LABELS.software.label}
            value={draft.notes.software}
            onChange={(value) => setNote("software", value)}
            placeholder={NOTE_LABELS.software.placeholder}
            rows={3}
          />
          <LabeledTextarea
            label={NOTE_LABELS.capabilities.label}
            value={draft.notes.capabilities}
            onChange={(value) => setNote("capabilities", value)}
            placeholder={NOTE_LABELS.capabilities.placeholder}
            rows={4}
          />
          <LabeledTextarea
            label={NOTE_LABELS.integration.label}
            value={draft.notes.integration}
            onChange={(value) => setNote("integration", value)}
            placeholder={NOTE_LABELS.integration.placeholder}
            rows={3}
          />
        </div>
      </Panel>
    </div>
  );
}
