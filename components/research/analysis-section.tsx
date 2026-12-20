"use client";

import { Activity, GitBranch, HelpCircle, Plus, Target, Trash, TriangleExclamationPoint } from "lucide-react";

import {
  GuidancePanel,
  LabeledInput,
  LabeledTextarea,
  Panel,
  QuestionList,
  smallButtonClass,
} from "@/components/research/ui";
import {
  NOTE_LABELS,
  PRIORITY_BANDS,
  PRIORITY_DIMENSIONS,
  PROBLEM_CATEGORIES,
  classifyProblem,
  priorityForScore,
  problemTotal,
  type InformationFlow,
  type LaundryResearch,
  type ProblemRow,
} from "@/lib/laundry";
import { cn } from "@/lib/utils";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

const priorityStyles: Record<string, string> = {
  "very-high": "border-stamp/45 bg-stamp/[0.08] text-stamp",
  high: "border-stamp/25 bg-stamp/[0.04] text-stamp/85",
  medium: "border-ink/20 bg-paper text-ink/65",
  low: "border-cobalt/25 bg-cobalt/[0.05] text-cobalt",
  none: "border-rule bg-paper text-ink/50",
};

function nextProblemCode(rows: ProblemRow[]): string {
  const highest = rows.reduce((max, row) => {
    const parsed = Number.parseInt(row.problemCode.replace(/\D/g, ""), 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 0);
  return `PR${String(highest + 1).padStart(3, "0")}`;
}

export function AnalysisSection({ draft, update }: SectionProps) {
  function setFlow<K extends keyof InformationFlow>(id: number, key: K, value: InformationFlow[K]) {
    update((prev) => ({
      ...prev,
      informationFlows: prev.informationFlows.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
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

  function setProblem<K extends keyof ProblemRow>(id: number, key: K, value: ProblemRow[K]) {
    update((prev) => ({
      ...prev,
      problems: prev.problems.map((problem) =>
        problem.id === id ? { ...problem, [key]: value } : problem,
      ),
    }));
  }

  function addProblem() {
    update((prev) => ({
      ...prev,
      problems: [
        ...prev.problems,
        {
          id: prev.problems.reduce((minimum, row) => Math.min(minimum, row.id), 0) - 1,
          problemCode: nextProblemCode(prev.problems),
          processAffected: "",
          description: "",
          whoAffected: "",
          evidence: "",
          frequency: "",
          cause: "",
          operationalImpact: "",
          financialImpact: "",
          workaround: "",
          scoreFrequency: 0,
          scoreSeverity: 0,
          scoreFinancial: 0,
          scoreTime: 0,
          scoreEmployees: 0,
          existingCapabilityChecked: "",
          potentialImprovement: "",
          integrationNeeded: "",
          feasibility: "",
        },
      ],
    }));
  }

  function removeProblem(id: number) {
    update((prev) => ({ ...prev, problems: prev.problems.filter((problem) => problem.id !== id) }));
  }

  const loggedProblems = draft.problems.filter(
    (problem) =>
      problem.description.trim() || problem.evidence.trim() || problem.processAffected.trim(),
  ).length;

  return (
    <div className="space-y-5">
      <Panel
        eyebrow="Part 3 · §12 Information and communication flow"
        title="Where information originates and how it moves"
        subtitle="For each information type, identify where it originates, where it is stored, who needs it and how it is shared."
        icon={<GitBranch className="h-4 w-4" />}
      >
        <div className="space-y-3">
          {draft.informationFlows.map((flow) => (
            <div key={flow.id} className="rounded-lg border border-rule bg-paper p-4">
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                <p className="text-sm font-semibold text-ink">{flow.information}</p>
              </div>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <LabeledInput
                  label="Created by"
                  value={flow.createdBy}
                  onChange={(value) => setFlow(flow.id, "createdBy", value)}
                  placeholder="Role / person"
                />
                <LabeledInput
                  label="Stored in"
                  value={flow.storedIn}
                  onChange={(value) => setFlow(flow.id, "storedIn", value)}
                  placeholder="System / paper"
                />
                <LabeledInput
                  label="Shared with"
                  value={flow.sharedWith}
                  onChange={(value) => setFlow(flow.id, "sharedWith", value)}
                  placeholder="Who needs it?"
                />
                <LabeledInput
                  label="How shared"
                  value={flow.sharedHow}
                  onChange={(value) => setFlow(flow.id, "sharedHow", value)}
                  placeholder="Verbal, WhatsApp, system..."
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 3 · §12 Information flow questions"
        title="Trace order information"
        subtitle="Ask about origin, storage, access, transfer and what happens when information is wrong or incomplete."
        icon={<HelpCircle className="h-4 w-4" />}
      >
        <QuestionList
          questions={draft.questions}
          section="information_flow"
          onAnswerChange={(id, answer) => setAnswer(id, answer)}
        />
        <LabeledTextarea
          className="mt-4"
          label={NOTE_LABELS.handovers.label}
          value={draft.notes.handovers}
          onChange={(value) => update((prev) => ({ ...prev, notes: { ...prev.notes, handovers: value } }))}
          placeholder={NOTE_LABELS.handovers.placeholder}
          rows={4}
        />
      </Panel>

      <Panel
        eyebrow="Part 3 · §13 Problem identification"
        title="Problems supported by evidence"
        subtitle="A problem should be supported by an observation, a participant's account, a record or a measurement. Distinguish recurring problems from isolated incidents."
        icon={<TriangleExclamationPoint className="h-4 w-4" />}
        action={
          <button type="button" onClick={addProblem} className={smallButtonClass}>
            <Plus className="h-3.5 w-3.5" />
            Add problem
          </button>
        }
      >
        <GuidancePanel title="Problem categories" className="mb-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {PROBLEM_CATEGORIES.map((category) => (
              <div key={category.category} className="rounded-md border border-rule bg-paper p-3">
                <p className="text-xs font-medium text-ink">{category.category}</p>
                <p className="mt-0.5 text-[11px] leading-4 text-ink/50">{category.examples}</p>
              </div>
            ))}
          </div>
        </GuidancePanel>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-ink/55">
          <span>
            {loggedProblems} of {draft.problems.length} problems have evidence recorded
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PRIORITY_BANDS.map((band) => (
              <span
                key={band.score}
                className="inline-flex items-center gap-1.5 rounded-sm border border-rule bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink/55"
              >
                {band.priority}
                <span className="text-ink/35">{band.score}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {draft.problems.map((problem) => {
            const total = problemTotal(problem);
            const level = classifyProblem(problem);
            return (
              <div
                key={problem.id}
                className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-ink/25 sm:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-sm border border-cobalt/25 bg-cobalt/[0.06] px-2.5 py-1 font-mono text-[10px] font-semibold text-cobalt">
                      {problem.problemCode}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink/40">
                      Problem record
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.06em]",
                        priorityStyles[level],
                      )}
                    >
                      {priorityForScore(total)}
                      <span className="opacity-70">{total}/25</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removeProblem(problem.id)}
                      aria-label={`Remove ${problem.problemCode}`}
                      title="Remove problem"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-sheet text-ink/45 transition-colors hover:border-stamp/35 hover:text-stamp sm:h-9 sm:w-9"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  <LabeledInput
                    label="Problem ID"
                    value={problem.problemCode}
                    onChange={(value) => setProblem(problem.id, "problemCode", value)}
                    placeholder="PR001"
                  />
                  <LabeledInput
                    label="Process affected"
                    value={problem.processAffected}
                    onChange={(value) => setProblem(problem.id, "processAffected", value)}
                    placeholder="e.g. Order handover"
                  />
                  <LabeledInput
                    label="Who is affected?"
                    value={problem.whoAffected}
                    onChange={(value) => setProblem(problem.id, "whoAffected", value)}
                    placeholder="Roles / customers"
                  />
                  <LabeledInput
                    label="Frequency"
                    value={problem.frequency}
                    onChange={(value) => setProblem(problem.id, "frequency", value)}
                    placeholder="e.g. 10 times per day"
                  />
                  <LabeledTextarea
                    className="sm:col-span-2"
                    label="Problem description"
                    value={problem.description}
                    onChange={(value) => setProblem(problem.id, "description", value)}
                    placeholder="What happens, and why is it a problem?"
                    rows={2}
                  />
                  <LabeledTextarea
                    className="sm:col-span-2"
                    label="Evidence / source"
                    value={problem.evidence}
                    onChange={(value) => setProblem(problem.id, "evidence", value)}
                    placeholder="Observation, account, record or measurement"
                    rows={2}
                  />
                  <LabeledTextarea
                    className="sm:col-span-2"
                    label="Cause"
                    value={problem.cause}
                    onChange={(value) => setProblem(problem.id, "cause", value)}
                    placeholder="Why does it happen?"
                    rows={2}
                  />
                  <LabeledTextarea
                    label="Operational impact"
                    value={problem.operationalImpact}
                    onChange={(value) => setProblem(problem.id, "operationalImpact", value)}
                    placeholder="Delay, rework, visibility..."
                    rows={2}
                  />
                  <LabeledTextarea
                    label="Financial impact"
                    value={problem.financialImpact}
                    onChange={(value) => setProblem(problem.id, "financialImpact", value)}
                    placeholder="Cost, lost revenue, refunds..."
                    rows={2}
                  />
                  <LabeledTextarea
                    className="sm:col-span-2"
                    label="Current workaround"
                    value={problem.workaround}
                    onChange={(value) => setProblem(problem.id, "workaround", value)}
                    placeholder="How do staff cope with it today?"
                    rows={2}
                  />
                </div>

                <div className="mt-4 rounded-md border border-rule bg-sheet p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink/50">
                      Prioritise · score 1 (very low) to 5 (very high)
                    </p>
                    <span className="text-[11px] text-ink/40">Click an active score to clear it</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {PRIORITY_DIMENSIONS.map((dimension) => {
                      const current = problem[dimension.key];
                      return (
                        <div key={dimension.key}>
                          <p className="mb-1.5 text-xs text-ink/65">{dimension.label}</p>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((value) => {
                              const active = current === value;
                              return (
                                <button
                                  key={value}
                                  type="button"
                                  aria-label={`${dimension.label} score ${value}`}
                                  aria-pressed={active}
                                  onClick={() =>
                                    setProblem(problem.id, dimension.key, active ? 0 : value)
                                  }
                                  className={cn(
                                    "h-8 w-8 rounded-sm border font-mono text-xs font-medium transition-colors sm:h-7 sm:w-7",
                                    active
                                      ? "border-cobalt bg-cobalt text-white"
                                      : "border-rule bg-paper text-ink/45 hover:border-cobalt/40 hover:text-ink",
                                    value <= current && !active && "border-cobalt/25 text-cobalt",
                                  )}
                                >
                                  {value}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 3 · §14 Measure the impact"
        title="Quantify problems where possible"
        subtitle="Record the measurement period and source. Do not present estimates as measured facts."
        icon={<Activity className="h-4 w-4" />}
      >
        <GuidancePanel title="Illustrative calculation" className="mb-4">
          If a task takes 5 minutes and occurs 12 times per day, it consumes 60 minutes per day. At
          22 working days, that is 22 hours per month. Use this method only with verified time and
          frequency data.
        </GuidancePanel>
        <div className="grid gap-3.5 lg:grid-cols-2">
          {draft.impactMeasures.map((measure) => (
            <div key={measure.id} className="rounded-lg border border-rule bg-paper p-4">
              <div className="flex items-center gap-2">
                <Target className="h-3.5 w-3.5 text-cobalt" />
                <p className="text-sm font-semibold text-ink">{measure.measurement}</p>
              </div>
              <p className="mt-1 text-xs leading-5 text-ink/55">What to establish: {measure.prompt}</p>
              <LabeledTextarea
                className="mt-3"
                label="Finding / evidence"
                value={measure.finding}
                onChange={(value) =>
                  update((prev) => ({
                    ...prev,
                    impactMeasures: prev.impactMeasures.map((item) =>
                      item.id === measure.id ? { ...item, finding: value } : item,
                    ),
                  }))
                }
                placeholder="Measured finding, period and source"
                rows={2}
                textareaClassName="min-h-16"
              />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
