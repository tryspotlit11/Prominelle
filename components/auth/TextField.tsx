import type { InputHTMLAttributes } from "react";

/* Shared input styling for every auth form: a visible label above a tall,
   soft field, an optional hint underneath that is wired to the input with
   aria-describedby. */
export const FIELD_INPUT =
  "block h-12 w-full appearance-none rounded-[12px] border border-white/[0.1] bg-white/[0.03] px-4 text-body-15 text-ink shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-muted hover:border-white/[0.16] focus:border-accent/70 focus:bg-white/[0.04]";

export const FIELD_LABEL = "mb-2 block text-body-13 font-[500] text-ink-secondary";

export default function TextField({
  id,
  label,
  hint,
  describedBy,
  className = "",
  ...input
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  /** Extra ids to describe the input, e.g. the form's status message. */
  describedBy?: string;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const described = [hintId, describedBy].filter(Boolean).join(" ") || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <input id={id} aria-describedby={described} className={FIELD_INPUT} {...input} />
      {hint && (
        <p id={hintId} className="mt-1.5 text-body-13 text-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
