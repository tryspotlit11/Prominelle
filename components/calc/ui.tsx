"use client";

import { useId } from "react";

/* The two controls every calculator shares: a number with a slider, and a
   row of on/off chips. Large targets, 16px text so phones do not zoom. */

export function NumberField({
  label, value, onChange, min, max, step = 1, prefix, suffix, sliderMax,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  /** the slider can stop earlier than the largest number you may type */
  sliderMax?: number;
}) {
  const id = useId();
  const top = sliderMax ?? max;
  const clamp = (n: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="text-body-15 text-ink-secondary">{label}</label>
        <span className="flex items-center gap-1 rounded-[10px] border border-white/[0.1] bg-white/[0.03] px-3 focus-within:border-white/30">
          {prefix && <span className="text-body-15 text-ink-muted">{prefix}</span>}
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={value || ""}
            onChange={(e) => onChange(Math.min(max, Math.max(0, Number(e.target.value))))}
            onBlur={() => onChange(clamp(value))}
            className="numeric h-10 w-[5.5rem] bg-transparent text-right text-[16px] text-ink outline-none [appearance:textfield] focus-visible:shadow-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          {suffix && <span className="text-body-15 text-ink-muted">{suffix}</span>}
        </span>
      </div>
      <input
        type="range"
        aria-label={`${label}, slider`}
        min={min}
        max={top}
        step={step}
        value={Math.min(top, value)}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-6 w-full cursor-pointer accent-[var(--accent)]"
      />
    </div>
  );
}

export function Chips<T extends string>({
  label, options, on, toggle,
}: {
  label: string;
  options: readonly (readonly [T, string])[];
  on: (id: T) => boolean;
  toggle: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-body-15 text-ink-secondary">{label}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map(([id, name]) => (
          <button
            key={id}
            type="button"
            aria-pressed={on(id)}
            onClick={() => toggle(id)}
            className={`min-h-10 cursor-pointer rounded-full border px-4 text-body-13 font-[500] transition-colors ${
              on(id) ? "border-transparent bg-action text-action-ink" : "border-white/[0.12] text-ink-secondary hover:border-white/30 hover:text-ink"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
