"use client";

import {
  BookOpen,
  Building,
  CalendarClock,
  ClipboardList,
  FileText,
  ListChecks,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  CheckRow,
  GuidancePanel,
  LabeledInput,
  LabeledTextarea,
  Panel,
} from "@/components/research/ui";
import {
  RESEARCH_OBJECTIVES,
  VISIT_SEQUENCE,
  type BusinessProfile,
  type LaundryResearch,
  type ResearchDetails,
} from "@/lib/laundry";
import { cn } from "@/lib/utils";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

export function PlanSection({ draft, update }: SectionProps) {
  const { details, phases, interviews, businessProfile } = draft;
  const donePhases = phases.filter((phase) => phase.done).length;

  function setDetail(key: keyof ResearchDetails, value: string) {
    update((prev) => ({ ...prev, details: { ...prev.details, [key]: value } }));
  }

  function setProfile<K extends keyof BusinessProfile>(key: K, value: BusinessProfile[K]) {
    update((prev) => ({ ...prev, businessProfile: { ...prev.businessProfile, [key]: value } }));
  }

  return (
    <div className="space-y-5">
      <Panel
        eyebrow="Part 1 · Research plan"
        title="Research details"
        subtitle="Complete before the visit. Keep confirmed facts separate from assumptions."
        icon={<ClipboardList className="h-4 w-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <LabeledInput
            label="Business name"
            value={details.businessName}
            onChange={(value) => setDetail("businessName", value)}
            placeholder="To confirm"
          />
          <LabeledInput
            label="Location"
            value={details.location}
            onChange={(value) => setDetail("location", value)}
            placeholder="Centurion, Gauteng"
          />
          <LabeledInput
            label="Researcher(s)"
            value={details.researchers}
            onChange={(value) => setDetail("researchers", value)}
            placeholder="Who is conducting the research?"
          />
          <LabeledInput
            label="Contact person"
            value={details.contactPerson}
            onChange={(value) => setDetail("contactPerson", value)}
            placeholder="Owner / manager"
          />
          <LabeledInput
            label="Visit date / time"
            type="datetime-local"
            value={details.visitDate}
            onChange={(value) => setDetail("visitDate", value)}
          />
          <LabeledInput
            label="Permission confirmed by"
            value={details.permissionConfirmedBy}
            onChange={(value) => setDetail("permissionConfirmedBy", value)}
            placeholder="Who approved the visit?"
          />
          <LabeledTextarea
            className="sm:col-span-2"
            label="Research purpose"
            value={details.researchPurpose}
            onChange={(value) => setDetail("researchPurpose", value)}
            rows={3}
          />
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Panel
          eyebrow="Part 1 · Research objectives"
          title="What the research must establish"
          subtitle="Two purposes: discover genuine operational problems, and collect real processes and situations for a credible advertisement."
          icon={<BookOpen className="h-4 w-4" />}
        >
          <div className="grid gap-2.5 sm:grid-cols-2">
            {RESEARCH_OBJECTIVES.map((item) => (
              <div key={item.objective} className="rounded-md border border-rule bg-paper p-3.5">
                <p className="text-sm font-medium text-ink">{item.objective}</p>
                <p className="mt-1 text-xs leading-5 text-ink/60">{item.establish}</p>
              </div>
            ))}
          </div>
          <GuidancePanel title="Research principle" className="mt-4">
            Do not assume a problem exists until you have evidence. A manual process is not
            automatically inefficient; establish whether it causes a meaningful cost, delay, error
            or constraint.
          </GuidancePanel>
        </Panel>

        <Panel
          eyebrow="Part 1 · Suggested visit sequence"
          title="How the visit flows"
          icon={<ListChecks className="h-4 w-4" />}
        >
          <ol className="space-y-2.5">
            {VISIT_SEQUENCE.map((step, index) => (
              <li key={step} className="flex items-start gap-3 text-sm leading-6 text-ink/75">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-rule bg-paper font-mono text-[10px] font-medium text-cobalt">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <GuidancePanel title="Interview technique" className="mt-4">
            Ask open-ended questions. Instead of asking whether automated WhatsApp notifications
            would help, ask how customers currently find out whether their clothes are ready.
          </GuidancePanel>
        </Panel>
      </div>

      <Panel
        eyebrow="Part 1 · Research phases"
        title="Phases and suggested timing"
        subtitle="The timings are guides, not deadlines. Do not interrupt staff or force an order through the process for research purposes."
        icon={<CalendarClock className="h-4 w-4" />}
        action={
          <span className="shrink-0 rounded-md border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink/55">
            {donePhases}/{phases.length} phases done
          </span>
        }
      >
        <div className="space-y-2.5">
          {phases.map((phase) => (
            <CheckRow
              key={phase.id}
              checked={phase.done}
              onChange={(checked) =>
                update((prev) => ({
                  ...prev,
                  phases: prev.phases.map((item) =>
                    item.id === phase.id ? { ...item, done: checked } : item,
                  ),
                }))
              }
            >
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span
                  className={cn(
                    "inline-flex h-6 min-w-6 items-center justify-center rounded-sm px-1.5 font-mono text-[10px] font-semibold",
                    phase.done ? "bg-leaf/[0.08] text-leaf" : "bg-paper text-ink/55",
                  )}
                >
                  {phase.phaseNumber}
                </span>
                <span className="font-medium text-ink">{phase.activity}</span>
                <span className="rounded-sm border border-rule bg-sheet px-2 py-0.5 font-mono text-[10px] text-ink/50">
                  {phase.suggestedDuration}
                </span>
              </span>
              <span className="mt-1 block text-xs leading-5 text-ink/50">Output: {phase.output}</span>
            </CheckRow>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 1 · Interview the right people"
        title="Interview plan"
        subtitle="Capture role-specific experiences separately. Notes stay editable as the visit progresses."
        icon={<Users className="h-4 w-4" />}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {interviews.map((interview) => (
            <div key={interview.id} className="rounded-lg border border-rule bg-paper p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-ink">{interview.person}</p>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-cobalt">
                    {interview.role}
                  </p>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-md border border-rule bg-sheet text-ink/40">
                  <Users className="h-3.5 w-3.5" />
                </span>
              </div>
              <p className="mt-3 text-xs leading-6 text-ink/60">
                <span className="font-medium text-ink/75">Focus: </span>
                {interview.researchFocus}
              </p>
              <LabeledTextarea
                className="mt-3"
                label="Interview notes"
                value={interview.notes}
                onChange={(value) =>
                  update((prev) => ({
                    ...prev,
                    interviews: prev.interviews.map((item) =>
                      item.id === interview.id ? { ...item, notes: value } : item,
                    ),
                  }))
                }
                placeholder="What did this person report or show?"
                rows={3}
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 2 · Field template"
        title="Business profile"
        subtitle="Complete during or immediately after the visit. Write what was actually observed or reported; mark anything not verified as unknown or to confirm."
        icon={<Building className="h-4 w-4" />}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <LabeledInput
            label="Business name"
            value={businessProfile.businessName}
            onChange={(value) => setProfile("businessName", value)}
            placeholder="To confirm"
          />
          <LabeledInput
            label="Location / area"
            value={businessProfile.locationArea}
            onChange={(value) => setProfile("locationArea", value)}
          />
          <LabeledInput
            label="Owner / manager interviewed"
            value={businessProfile.ownerManagerInterviewed}
            onChange={(value) => setProfile("ownerManagerInterviewed", value)}
            placeholder="Name and role"
          />
          <LabeledInput
            label="Years in operation"
            value={businessProfile.yearsInOperation}
            onChange={(value) => setProfile("yearsInOperation", value)}
          />
          <LabeledInput
            label="Number of employees"
            value={businessProfile.employeeCount}
            onChange={(value) => setProfile("employeeCount", value)}
          />
          <LabeledInput
            label="Operating hours"
            value={businessProfile.operatingHours}
            onChange={(value) => setProfile("operatingHours", value)}
          />
          <LabeledInput
            label="Approximate orders per day"
            value={businessProfile.ordersPerDay}
            onChange={(value) => setProfile("ordersPerDay", value)}
          />
          <LabeledInput
            label="Busy and quiet periods"
            value={businessProfile.busyQuietPeriods}
            onChange={(value) => setProfile("busyQuietPeriods", value)}
          />
          <LabeledInput
            label="Customer types"
            value={businessProfile.customerTypes}
            onChange={(value) => setProfile("customerTypes", value)}
          />
          <LabeledInput
            className="sm:col-span-2 xl:col-span-1"
            label="Services offered"
            value={businessProfile.servicesOffered}
            onChange={(value) => setProfile("servicesOffered", value)}
            placeholder="Washing, ironing, alterations, key cutting..."
          />
          <LabeledTextarea
            className="sm:col-span-2"
            label="Existing software and systems"
            value={businessProfile.existingSoftware}
            onChange={(value) => setProfile("existingSoftware", value)}
            rows={2}
            placeholder="POS, CRM and any other tools mentioned"
          />
          <LabeledTextarea
            className="sm:col-span-2 xl:col-span-3"
            label="General observations"
            value={businessProfile.generalObservations}
            onChange={(value) => setProfile("generalObservations", value)}
            rows={3}
          />
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-r-md border-l-2 border-leaf bg-leaf/[0.035] px-4 py-3.5 text-xs leading-6 text-ink/65">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-leaf" />
          <p>
            Before the visit, confirm permission to interview, observe and document the workflow.
            Agree whether photographs, screen viewing or recording are allowed and avoid collecting
            customer names, phone numbers, payment details or other personal information.
          </p>
        </div>
      </Panel>

      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink/40">
        <FileText className="h-3.5 w-3.5" />
        Source template: {draft.research.templateFile ?? "ASG STUDIOS Laundry Business Process Discovery Research Template"}
      </div>
    </div>
  );
}
