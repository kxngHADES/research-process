"use client";

import { Megaphone, MessageSquare, Sparkles, Target } from "lucide-react";

import { GuidancePanel, LabeledInput, LabeledTextarea, Panel, QuestionList } from "@/components/research/ui";
import type { LaundryResearch } from "@/lib/laundry";

interface SectionProps {
  draft: LaundryResearch;
  update: (updater: (prev: LaundryResearch) => LaundryResearch) => void;
}

export function AdvertisingSection({ draft, update }: SectionProps) {
  function setAnswer(id: number, answer: string) {
    update((prev) => ({
      ...prev,
      questions: prev.questions.map((question) =>
        question.id === id ? { ...question, answer } : question,
      ),
    }));
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-r-md border-l-2 border-cobalt bg-cobalt/[0.035] px-4 py-3.5 text-sm leading-6 text-ink/70">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
        <p>
          The advert should focus on one real, relatable and visually demonstrable problem. The
          angles below are research hypotheses, not claims about the laundry business — validate
          them with evidence before using one.
        </p>
      </div>

      <Panel
        eyebrow="Part 5 · §19 Select a verified advertising angle"
        title="Candidate advertising angles"
        subtitle="For each hypothesis, record what must be validated and the potential software solution."
        icon={<Megaphone className="h-4 w-4" />}
      >
        <div className="grid gap-3.5 lg:grid-cols-2">
          {draft.advertisingAngles.map((angle) => (
            <div key={angle.id} className="rounded-lg border border-rule bg-paper p-4">
              <div className="mb-3.5 flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-cobalt/25 bg-cobalt/[0.06] text-cobalt">
                  <Target className="h-4 w-4" />
                </span>
                <LabeledInput
                  className="flex-1"
                  label="Possible angle"
                  value={angle.angle}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      advertisingAngles: prev.advertisingAngles.map((item) =>
                        item.id === angle.id ? { ...item, angle: value } : item,
                      ),
                    }))
                  }
                />
              </div>
              <div className="grid gap-3.5">
                <LabeledTextarea
                  label="What to validate"
                  value={angle.whatToValidate}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      advertisingAngles: prev.advertisingAngles.map((item) =>
                        item.id === angle.id ? { ...item, whatToValidate: value } : item,
                      ),
                    }))
                  }
                  rows={2}
                />
                <LabeledInput
                  label="Potential solution"
                  value={angle.potentialSolution}
                  onChange={(value) =>
                    update((prev) => ({
                      ...prev,
                      advertisingAngles: prev.advertisingAngles.map((item) =>
                        item.id === angle.id ? { ...item, potentialSolution: value } : item,
                      ),
                    }))
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        eyebrow="Part 5 · §19 Advertising research question"
        title="Findings that back the story"
        subtitle="A credible angle needs evidence. Record verified answers, not assumptions."
        icon={<MessageSquare className="h-4 w-4" />}
      >
        <QuestionList
          questions={draft.questions}
          section="advertising"
          onAnswerChange={(id, answer) => setAnswer(id, answer)}
        />
      </Panel>

      <Panel
        eyebrow="Part 5 · §20 Advertising story development"
        title="Shape the research-based story"
        subtitle="Build the advert from real processes, challenges and situations captured during fieldwork."
        icon={<Megaphone className="h-4 w-4" />}
      >
        <div className="space-y-3.5">
          {draft.advertisingStory.map((row) => (
            <div
              key={row.id}
              className="grid gap-3.5 rounded-lg border border-rule bg-paper p-4 md:grid-cols-[220px_1fr]"
            >
              <div>
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-cobalt">
                  Story element
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">{row.element}</p>
              </div>
              <LabeledTextarea
                label="Research-based details"
                value={row.details}
                onChange={(value) =>
                  update((prev) => ({
                    ...prev,
                    advertisingStory: prev.advertisingStory.map((item) =>
                      item.id === row.id ? { ...item, details: value } : item,
                    ),
                  }))
                }
                placeholder="What does the evidence support for this element?"
                rows={2}
                textareaClassName="min-h-16"
              />
            </div>
          ))}
        </div>
        <GuidancePanel title="Advertising rule" className="mt-4">
          Do not claim that ASG STUDIOS saves a specific amount of time or money unless the claim
          is supported by evidence. Do not portray the business as incompetent; show how technology
          can improve an otherwise functioning operation.
        </GuidancePanel>
      </Panel>
    </div>
  );
}
