"use client";

import { ArrowRight, Lightbulb, Route, ShieldCheck, Wrench } from "lucide-react";

import { GuidancePanel, LabeledInput, LabeledTextarea, Panel, QuestionList } from "@/components/research/ui";
import {
  NOTE_LABELS,
  type LaundryResearch,
  type ProblemRow,
} from "@/lib/laundry";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

export function SolutionsSection({ draft, update }: SectionProps) {
  function setProblem<K extends keyof ProblemRow>(id: number, key: K, value: ProblemRow[K]) {
    update((prev) => ({
      ...prev,
      problems: prev.problems.map((problem) =>
        problem.id === id ? { ...problem, [key]: value } : problem,
      ),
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

  function setNote(section: "futureWorkflow" | "technicalNotes", value: string) {
    update((prev) => ({ ...prev, notes: { ...prev.notes, [section]: value } }));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-r-md border-l-2 border-leaf bg-leaf/[0.035] px-4 py-3.5 text-sm leading-6 text-ink/70">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
        <p>
          Complete this section only after the problem has been validated. First check whether the
          current POS, CRM or another existing tool already provides the required functionality.
        </p>
      </div>

      <Panel
        eyebrow="Part 4 · §16 Evaluate possible software solutions"
        title="Solution fit per problem"
        subtitle="For each problem, record what existing capability was checked, the potential improvement, whether integration is needed and the feasibility evidence."
        icon={<Wrench className="h-4 w-4" />}
      >
        <div className="space-y-3.5">
          {draft.problems.map((problem) => (
            <div
              key={problem.id}
              className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-ink/25"
            >
              <div className="flex flex-wrap items-start gap-2.5">
                <span className="rounded-sm border border-cobalt/25 bg-cobalt/[0.06] px-2.5 py-1 font-mono text-[10px] font-semibold text-cobalt">
                  {problem.problemCode}
                </span>
                <p className="min-w-0 flex-1 text-sm leading-6 text-ink/75">
                  {problem.description.trim() || (
                    <span className="text-ink/40">No validated problem described yet — verify it in Analysis first.</span>
                  )}
                </p>
              </div>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                <LabeledTextarea
                  label="Existing capability checked"
                  value={problem.existingCapabilityChecked}
                  onChange={(value) => setProblem(problem.id, "existingCapabilityChecked", value)}
                  placeholder="Did the current POS, CRM or another tool already cover this?"
                  rows={2}
                />
                <LabeledTextarea
                  label="Potential improvement"
                  value={problem.potentialImprovement}
                  onChange={(value) => setProblem(problem.id, "potentialImprovement", value)}
                  placeholder="Configuration, automation, integration or new workflow"
                  rows={2}
                />
                <LabeledInput
                  label="Integration needed?"
                  value={problem.integrationNeeded}
                  onChange={(value) => setProblem(problem.id, "integrationNeeded", value)}
                  placeholder="Yes / No / To confirm"
                />
                <LabeledTextarea
                  label="Feasibility / evidence"
                  value={problem.feasibility}
                  onChange={(value) => setProblem(problem.id, "feasibility", value)}
                  placeholder="API, data access, devices, cost or other evidence"
                  rows={2}
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 4 · §16 Technical feasibility questions"
        title="Validate before recommending"
        subtitle="Check existing functionality, configuration, APIs, data access, infrastructure, costs and ownership."
        icon={<Lightbulb className="h-4 w-4" />}
      >
        <QuestionList
          questions={draft.questions}
          section="feasibility"
          onAnswerChange={(id, answer) => setAnswer(id, answer)}
        />
      </Panel>

      <Panel
        eyebrow="Part 4 · §17 Proposed future workflow (TO-BE)"
        title="Describe the improved process"
        subtitle="Show which tasks change, which systems exchange information, who is responsible and what happens when an exception occurs."
        icon={<Route className="h-4 w-4" />}
      >
        <div className="space-y-3.5">
          {draft.futureWorkflow.map((stage) => (
            <div key={stage.id} className="rounded-lg border border-rule bg-paper p-4">
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-sm border border-cobalt/25 bg-cobalt/[0.06] text-cobalt">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <p className="text-sm font-semibold text-ink">{stage.stage}</p>
              </div>
              <div className="grid gap-3.5 lg:grid-cols-3">
                <LabeledTextarea
                  label="Current process (AS-IS)"
                  value={stage.currentProcess}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      futureWorkflow: prev.futureWorkflow.map((item) =>
                        item.id === stage.id ? { ...item, currentProcess: value } : item,
                      ),
                    }))
                  }
                  rows={3}
                />
                <LabeledTextarea
                  label="Proposed process (TO-BE)"
                  value={stage.proposedProcess}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      futureWorkflow: prev.futureWorkflow.map((item) =>
                        item.id === stage.id ? { ...item, proposedProcess: value } : item,
                      ),
                    }))
                  }
                  rows={3}
                />
                <LabeledTextarea
                  label="Expected benefit"
                  value={stage.expectedBenefit}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      futureWorkflow: prev.futureWorkflow.map((item) =>
                        item.id === stage.id ? { ...item, expectedBenefit: value } : item,
                      ),
                    }))
                  }
                  rows={3}
                />
              </div>
            </div>
          ))}
        </div>
        <LabeledTextarea
          className="mt-4"
          label={NOTE_LABELS.futureWorkflow.label}
          value={draft.notes.futureWorkflow}
          onChange={(value) => setNote("futureWorkflow", value)}
          placeholder={NOTE_LABELS.futureWorkflow.placeholder}
          rows={3}
        />
      </Panel>

      <Panel
        eyebrow="Part 4 · §18 Solution assessment"
        title="Assess the proposed solution"
        subtitle="Summarise the problem, users, requirements, impact, risks and how success will be measured."
        icon={<ShieldCheck className="h-4 w-4" />}
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          {draft.solutionAssessment.map((row) => (
            <div key={row.id} className="rounded-lg border border-rule bg-paper p-4">
              <p className="text-sm font-semibold text-ink">{row.area}</p>
              <LabeledTextarea
                className="mt-3"
                label="Findings"
                value={row.findings}
                onChange={(value) =>
                  update((prev) => ({
                    ...prev,
                    solutionAssessment: prev.solutionAssessment.map((item) =>
                      item.id === row.id ? { ...item, findings: value } : item,
                    ),
                  }))
                }
                placeholder="Record assessment findings..."
                rows={2}
                textareaClassName="min-h-16"
              />
            </div>
          ))}
        </div>
        <LabeledTextarea
          className="mt-4"
          label={NOTE_LABELS.technicalNotes.label}
          value={draft.notes.technicalNotes}
          onChange={(value) => setNote("technicalNotes", value)}
          placeholder={NOTE_LABELS.technicalNotes.placeholder}
          rows={3}
        />
        <GuidancePanel title="Do not claim unsupported savings" className="mt-4">
          Do not claim specific time or cost savings unless supported by evidence. Do not portray
          the business as incompetent; show how technology can improve an otherwise functioning
          operation.
        </GuidancePanel>
      </Panel>
    </div>
  );
}
