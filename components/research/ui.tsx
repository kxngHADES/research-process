"use client";

import { useId, type ReactNode } from "react";
import { CircleCheck } from "lucide-react";

import { PaperSheet, ProgressRule } from "@/components/ui/docket";
import type { QuestionRow, QuestionSection } from "@/lib/laundry";
import { cn } from "@/lib/utils";

export const inputClass =
  "min-h-11 w-full rounded-md border border-rule bg-sheet px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/30 outline-none transition-colors focus:border-cobalt focus:ring-2 focus:ring-cobalt/15";

export const textareaClass = `${inputClass} min-h-20 resize-y leading-6`;

export const smallButtonClass =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-ink/20 bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt sm:min-h-9";

export function Panel({
  eyebrow,
  title,
  subtitle,
  icon,
  action,
  children,
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <PaperSheet className={cn("p-5 sm:p-7", className)}>
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-4">
        <div className="flex min-w-0 items-start gap-3">
          {icon ? (
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-rule bg-paper text-cobalt">
              {icon}
            </span>
          ) : null}
          <div className="min-w-0">
            {eyebrow ? (
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-cobalt">
                {eyebrow}
              </p>
            ) : null}
            <h2 className="mt-1 font-display text-xl font-semibold tracking-[-0.025em] text-ink sm:text-2xl">
              {title}
            </h2>
            {subtitle ? (
              <p className="mt-1.5 max-w-3xl text-sm leading-6 text-ink/60">{subtitle}</p>
            ) : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="mt-5">{children}</div>
    </PaperSheet>
  );
}

const fieldLabelClass =
  "mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-ink/55";

export function LabeledInput({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  className,
  inputClassName,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
  className?: string;
  inputClassName?: string;
}) {
  const id = useId();
  return (
    <div className={cn("block", className)}>
      <label htmlFor={id} className={fieldLabelClass}>
        <span>{label}</span>
        {hint ? <span className="font-sans text-[11px] font-normal normal-case tracking-normal text-ink/35">{hint}</span> : null}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(inputClass, inputClassName)}
      />
    </div>
  );
}

export function LabeledTextarea({
  label,
  value,
  onChange,
  placeholder,
  hint,
  rows = 3,
  className,
  textareaClassName,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  rows?: number;
  className?: string;
  textareaClassName?: string;
}) {
  const id = useId();
  return (
    <div className={cn("block", className)}>
      <label htmlFor={id} className={fieldLabelClass}>
        <span>{label}</span>
        {hint ? <span className="font-sans text-[11px] font-normal normal-case tracking-normal text-ink/35">{hint}</span> : null}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={cn(textareaClass, textareaClassName)}
      />
    </div>
  );
}

export function CheckRow({
  checked,
  onChange,
  children,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-rule bg-paper/60 p-3.5 text-sm leading-6 text-ink/70 transition-colors hover:border-ink/30 hover:bg-paper",
        checked && "border-leaf/40 bg-leaf/[0.05] text-ink",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 accent-[#1F7A5A]"
      />
      <span className="min-w-0">{children}</span>
    </label>
  );
}

export function GuidancePanel({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside
      className={cn(
        "rounded-r-md border-l-2 border-cobalt bg-cobalt/[0.025] px-4 py-3.5 sm:px-5",
        className,
      )}
    >
      <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-cobalt">
        {title}
      </p>
      <div className="mt-2 text-sm leading-6 text-ink/65">{children}</div>
    </aside>
  );
}

export function QuestionList({
  questions,
  section,
  onAnswerChange,
}: {
  questions: QuestionRow[];
  section: QuestionSection;
  onAnswerChange: (id: number, answer: string) => void;
}) {
  const filtered = questions.filter((question) => question.section === section);
  const answered = filtered.filter((question) => question.answer.trim() !== "").length;
  const percent = filtered.length > 0 ? Math.round((answered / filtered.length) * 100) : 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4 text-xs text-ink/50">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em]">
          {answered} of {filtered.length} answered
        </span>
        <ProgressRule
          value={percent}
          tone={percent >= 100 ? "leaf" : "cobalt"}
          label={`${titleCase(section)} questions progress`}
          className="h-1.5 w-28"
        />
      </div>
      <ol className="space-y-2.5">
        {filtered.map((question, index) => {
          const hasAnswer = question.answer.trim() !== "";
          return (
            <li key={question.id} className="rounded-md border border-rule bg-sheet p-4">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[10px] font-medium",
                    hasAnswer
                      ? "border-leaf/40 bg-leaf/[0.08] text-leaf"
                      : "border-rule bg-paper text-ink/40",
                  )}
                >
                  {hasAnswer ? <CircleCheck className="h-3.5 w-3.5" /> : index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-6 text-ink/85">{question.question}</p>
                  <textarea
                    aria-label={question.question}
                    rows={2}
                    value={question.answer}
                    onChange={(event) => onAnswerChange(question.id, event.target.value)}
                    placeholder="Record the verified answer..."
                    className={cn(textareaClass, "mt-2.5 min-h-16")}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function titleCase(value: string): string {
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
