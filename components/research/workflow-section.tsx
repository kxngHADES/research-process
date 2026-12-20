"use client";

import { Clock, Eye, Plus, Trash, Users, Workflow } from "lucide-react";

import {
  GuidancePanel,
  LabeledInput,
  LabeledTextarea,
  Panel,
  smallButtonClass,
} from "@/components/research/ui";
import {
  DEPARTMENT_GUIDANCE,
  type DepartmentKey,
  type DepartmentNote,
  type LaundryResearch,
  type ObservationLogEntry,
  type ProcessObservation,
} from "@/lib/laundry";
import { cn } from "@/lib/utils";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

function nextTempId(rows: { id: number }[]): number {
  return rows.reduce((minimum, row) => Math.min(minimum, row.id), 0) - 1;
}

function nextCode(rows: { processCode: string }[]): string {
  const highest = rows.reduce((max, row) => {
    const parsed = Number.parseInt(row.processCode.replace(/\D/g, ""), 10);
    return Number.isFinite(parsed) ? Math.max(max, parsed) : max;
  }, 0);
  return `P${String(highest + 1).padStart(2, "0")}`;
}

export function WorkflowSection({ draft, update }: SectionProps) {
  function setStageNotes(id: number, actualNotes: string) {
    update((prev) => ({
      ...prev,
      workflowStages: prev.workflowStages.map((stage) =>
        stage.id === id ? { ...stage, actualNotes } : stage,
      ),
    }));
  }

  function setProcess<K extends keyof ProcessObservation>(
    id: number,
    key: K,
    value: ProcessObservation[K],
  ) {
    update((prev) => ({
      ...prev,
      processObservations: prev.processObservations.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }));
  }

  function addProcess() {
    update((prev) => ({
      ...prev,
      processObservations: [
        ...prev.processObservations,
        {
          id: nextTempId(prev.processObservations),
          processCode: nextCode(prev.processObservations),
          processName: "",
          responsibleRole: "",
          input: "",
          action: "",
          toolUsed: "",
          output: "",
          nextPerson: "",
          timeTaken: "",
          issues: "",
          notes: "",
        },
      ],
    }));
  }

  function removeProcess(id: number) {
    update((prev) => ({
      ...prev,
      processObservations: prev.processObservations.filter((item) => item.id !== id),
    }));
  }

  function setLog<K extends keyof ObservationLogEntry>(
    id: number,
    key: K,
    value: ObservationLogEntry[K],
  ) {
    update((prev) => ({
      ...prev,
      observationLog: prev.observationLog.map((item) =>
        item.id === id ? { ...item, [key]: value } : item,
      ),
    }));
  }

  function addLog() {
    update((prev) => ({
      ...prev,
      observationLog: [
        ...prev.observationLog,
        {
          id: nextTempId(prev.observationLog),
          observedTime: "",
          employeeRole: "",
          activity: "",
          observation: "",
          concernFollowup: "",
        },
      ],
    }));
  }

  function removeLog(id: number) {
    update((prev) => ({
      ...prev,
      observationLog: prev.observationLog.filter((item) => item.id !== id),
    }));
  }

  function setDepartment(department: DepartmentKey, observations: string) {
    update((prev) => {
      const exists = prev.departments.some((item) => item.department === department);
      const departments: DepartmentNote[] = exists
        ? prev.departments.map((item) =>
            item.department === department ? { ...item, observations } : item,
          )
        : [...prev.departments, { id: nextTempId(prev.departments), department, observations }];
      return { ...prev, departments };
    });
  }

  const mappedStages = draft.workflowStages.filter((stage) => stage.actualNotes.trim()).length;

  return (
    <div className="space-y-5">
      <Panel
        eyebrow="Part 2 · §8 Current-state workflow (AS-IS)"
        title="Follow a real customer order"
        subtitle="The stages below are prompts only. Record the actual process, including exceptions, informal handovers and steps that happen differently for different services."
        icon={<Workflow className="h-4 w-4" />}
        action={
          <span className="shrink-0 rounded-md border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink/55">
            {mappedStages}/{draft.workflowStages.length} stages mapped
          </span>
        }
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          {draft.workflowStages.map((stage) => {
            const mapped = stage.actualNotes.trim() !== "";
            return (
              <div
                key={stage.id}
                className={cn(
                  "rounded-lg border p-4 transition-colors",
                  mapped
                    ? "border-leaf/40 bg-leaf/[0.035]"
                    : "border-rule bg-paper/60",
                )}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px] font-semibold",
                      mapped
                        ? "border-leaf/40 bg-leaf/[0.08] text-leaf"
                        : "border-rule bg-sheet text-ink/45",
                    )}
                  >
                    {stage.stageNumber}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{stage.stageName}</p>
                    <p className="mt-0.5 text-xs leading-5 text-ink/50">{stage.prompt}</p>
                  </div>
                </div>
                <LabeledTextarea
                  className="mt-3"
                  label="Actual process notes"
                  value={stage.actualNotes}
                  onChange={(value) => setStageNotes(stage.id, value)}
                  placeholder="What actually happens at this stage?"
                  rows={2}
                  textareaClassName="min-h-16"
                />
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 2 · §9 Detailed process observation sheet"
        title="Process activity records"
        subtitle="Complete one record for every significant activity. Capture inputs, actions, tools, outputs, handovers, timings and exceptions."
        icon={<Eye className="h-4 w-4" />}
        action={
          <button type="button" onClick={addProcess} className={smallButtonClass}>
            <Plus className="h-3.5 w-3.5" />
            Add activity
          </button>
        }
      >
        {draft.processObservations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-rule bg-paper p-8 text-center">
            <p className="text-sm text-ink/55">No process activities recorded yet.</p>
            <button type="button" onClick={addProcess} className={`${smallButtonClass} mt-3`}>
              <Plus className="h-3.5 w-3.5" />
              Record the first activity
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {draft.processObservations.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-ink/25"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-sm border border-cobalt/25 bg-cobalt/[0.06] px-2.5 py-1 font-mono text-[10px] font-semibold text-cobalt">
                      {item.processCode}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink/40">
                      Process activity record
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeProcess(item.id)}
                    aria-label={`Remove ${item.processCode}`}
                    title="Remove activity"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-sheet text-ink/45 transition-colors hover:border-stamp/35 hover:text-stamp sm:h-9 sm:w-9"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <LabeledInput
                    label="Process ID"
                    value={item.processCode}
                    onChange={(value) => setProcess(item.id, "processCode", value)}
                    placeholder="P01"
                  />
                  <LabeledInput
                    label="Process name"
                    value={item.processName}
                    onChange={(value) => setProcess(item.id, "processName", value)}
                    placeholder="e.g. Order handover to backroom"
                  />
                  <LabeledInput
                    label="Responsible person / role"
                    value={item.responsibleRole}
                    onChange={(value) => setProcess(item.id, "responsibleRole", value)}
                    placeholder="Receptionist"
                  />
                  <LabeledTextarea
                    label="Input"
                    value={item.input}
                    onChange={(value) => setProcess(item.id, "input", value)}
                    placeholder="Information, items or instruction received"
                    rows={2}
                  />
                  <LabeledTextarea
                    label="Action"
                    value={item.action}
                    onChange={(value) => setProcess(item.id, "action", value)}
                    placeholder="What the person actually does"
                    rows={2}
                  />
                  <LabeledInput
                    label="System / tool used"
                    value={item.toolUsed}
                    onChange={(value) => setProcess(item.id, "toolUsed", value)}
                    placeholder="POS, CRM, paper, WhatsApp, verbal..."
                  />
                  <LabeledTextarea
                    label="Output"
                    value={item.output}
                    onChange={(value) => setProcess(item.id, "output", value)}
                    placeholder="What is produced or changed"
                    rows={2}
                  />
                  <LabeledInput
                    label="Next person / process"
                    value={item.nextPerson}
                    onChange={(value) => setProcess(item.id, "nextPerson", value)}
                    placeholder="Who receives the output next?"
                  />
                  <LabeledInput
                    label="Time taken"
                    value={item.timeTaken}
                    onChange={(value) => setProcess(item.id, "timeTaken", value)}
                    placeholder="Measured duration and method"
                  />
                  <LabeledTextarea
                    className="sm:col-span-2 lg:col-span-3"
                    label="Issues / exceptions"
                    value={item.issues}
                    onChange={(value) => setProcess(item.id, "issues", value)}
                    placeholder="Delay, rework, missing information, workaround"
                    rows={2}
                  />
                  <LabeledTextarea
                    className="sm:col-span-2 lg:col-span-3"
                    label="Additional observation notes"
                    value={item.notes}
                    onChange={(value) => setProcess(item.id, "notes", value)}
                    placeholder="Anything else worth remembering"
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        eyebrow="Part 2 · §10 Physical observation log"
        title="Events as they happen"
        subtitle="Use exact times where possible and avoid interpreting an event before you have enough evidence."
        icon={<Clock className="h-4 w-4" />}
        action={
          <button type="button" onClick={addLog} className={smallButtonClass}>
            <Plus className="h-3.5 w-3.5" />
            Add log entry
          </button>
        }
      >
        <GuidancePanel title="Examples to watch for" className="mb-4">
          Staff walking to another department to ask for an update; searching for a physical
          receipt; entering the same information twice; waiting for another employee; answering
          repeated order-status calls; or a manager interrupting work to request information.
        </GuidancePanel>

        {draft.observationLog.length === 0 ? (
          <div className="rounded-lg border border-dashed border-rule bg-paper p-8 text-center">
            <p className="text-sm text-ink/55">No observation events logged yet.</p>
            <button type="button" onClick={addLog} className={`${smallButtonClass} mt-3`}>
              <Plus className="h-3.5 w-3.5" />
              Log first observation
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {draft.observationLog.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-rule bg-paper p-4 transition-colors hover:border-ink/25"
              >
                <div className="mb-3.5 flex items-center justify-between">
                  <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink/45">
                    Observation entry
                  </span>
                  <button
                    type="button"
                    onClick={() => removeLog(item.id)}
                    aria-label="Remove observation entry"
                    title="Remove entry"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-sheet text-ink/45 transition-colors hover:border-stamp/35 hover:text-stamp sm:h-9 sm:w-9"
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <LabeledInput
                    label="Time"
                    value={item.observedTime}
                    onChange={(value) => setLog(item.id, "observedTime", value)}
                    placeholder="e.g. 10:42"
                  />
                  <LabeledInput
                    label="Employee / role"
                    value={item.employeeRole}
                    onChange={(value) => setLog(item.id, "employeeRole", value)}
                    placeholder="Receptionist"
                  />
                  <LabeledInput
                    label="Activity"
                    value={item.activity}
                    onChange={(value) => setLog(item.id, "activity", value)}
                    placeholder="What were they doing?"
                  />
                  <LabeledTextarea
                    className="sm:col-span-3"
                    label="What I observed"
                    value={item.observation}
                    onChange={(value) => setLog(item.id, "observation", value)}
                    placeholder="Factual record of what happened"
                    rows={2}
                  />
                  <LabeledTextarea
                    className="sm:col-span-3"
                    label="Possible concern / follow-up"
                    value={item.concernFollowup}
                    onChange={(value) => setLog(item.id, "concernFollowup", value)}
                    placeholder="What should be verified or clarified?"
                    rows={2}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel
        eyebrow="Part 2 · §11 Department-specific observation"
        title="Reception, backroom and specialist services"
        subtitle="Record observations and evidence per department. Ask the listed questions without interrupting staff."
        icon={<Users className="h-4 w-4" />}
      >
        <div className="grid gap-4 xl:grid-cols-3">
          {(Object.entries(DEPARTMENT_GUIDANCE) as [DepartmentKey, (typeof DEPARTMENT_GUIDANCE)[DepartmentKey]][]).map(
            ([key, guidance]) => {
              const note = draft.departments.find((item) => item.department === key);
              return (
                <div
                  key={key}
                  className="flex flex-col rounded-lg border border-rule bg-paper p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{guidance.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-cobalt">
                        {guidance.person}
                      </p>
                    </div>
                    <span className="rounded-md border border-rule bg-sheet px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.1em] text-ink/45">
                      Department
                    </span>
                  </div>
                  <ul className="mt-3.5 space-y-2">
                    {guidance.prompts.map((prompt) => (
                      <li key={prompt} className="flex items-start gap-2 text-xs leading-5 text-ink/60">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-cobalt" />
                        {prompt}
                      </li>
                    ))}
                  </ul>
                  <LabeledTextarea
                    className="mt-4 flex-1"
                    label="Observations and evidence"
                    value={note?.observations ?? ""}
                    onChange={(value) => setDepartment(key, value)}
                    placeholder="Record what was observed or reported..."
                    rows={5}
                  />
                </div>
              );
            },
          )}
        </div>
      </Panel>
    </div>
  );
}
