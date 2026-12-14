
import {
  useId,
  type ReactNode,
} from "react";

import type {
  LucideIcon,
} from "lucide-react";

// ========================================
// SECTION CARD
// ========================================

interface SectionProps {
  title: string;

  description: string;

  icon: LucideIcon;

  children: ReactNode;
}

export function LearningSection({
  title,
  description,
  icon: Icon,
  children,
}: SectionProps) {
  return (
    <section className="rounded-xl border border-[#35402D] bg-[#20271E]">
      <div className="flex items-start gap-3 border-b border-[#35402D] p-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#35402D]">
          <Icon
            size={20}
            className="text-[#C3B091]"
          />
        </div>

        <div>
          <h2 className="text-base font-semibold text-[#F5F1E7]">
            {title}
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
            {description}
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5">
        {children}
      </div>
    </section>
  );
}

// ========================================
// TOGGLE CONTROL
// ========================================

interface ToggleProps {
  label: string;

  description?: string;

  checked: boolean;

  disabled?: boolean;

  error?: string;

  onChange: (
    checked: boolean
  ) => void;
}

export function LearningToggle({
  label,
  description,
  checked,
  disabled = false,
  error,
  onChange,
}: ToggleProps) {
  const id = useId();

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <label
            id={`${id}-label`}
            htmlFor={id}
            className="text-sm font-medium text-[#F5F1E7]"
          >
            {label}
          </label>

          {description && (
            <p
              id={`${id}-description`}
              className="mt-1 text-xs leading-relaxed text-[#9CA394]"
            >
              {description}
            </p>
          )}
        </div>

        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          aria-labelledby={`${id}-label`}
          aria-describedby={
            [
              description
                ? `${id}-description`
                : null,

              error
                ? `${id}-error`
                : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          disabled={disabled}
          onClick={() =>
            onChange(!checked)
          }
          className={`
            relative h-6 w-11 shrink-0
            rounded-full transition-colors
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#C3B091]
            disabled:cursor-not-allowed
            disabled:opacity-50
            ${
              checked
                ? "bg-[#829B72]"
                : "bg-[#41483D]"
            }
          `}
        >
          <span
            className={`
              absolute top-1 left-1
              h-4 w-4 rounded-full
              bg-[#F5F1E7]
              transition-transform
              ${
                checked
                  ? "translate-x-5"
                  : "translate-x-0"
              }
            `}
          />
        </button>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          className="mt-2 text-xs text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ========================================
// NUMBER FIELD
// ========================================

interface NumberFieldProps {
  label: string;

  description?: string;

  value: number;

  min: number;

  max: number;

  unit?: string;

  disabled?: boolean;

  error?: string;

  onChange: (
    value: number
  ) => void;
}

export function LearningNumberField({
  label,
  description,
  value,
  min,
  max,
  unit,
  disabled = false,
  error,
  onChange,
}: NumberFieldProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-[#F5F1E7]"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={1}
          value={
            Number.isFinite(value)
              ? value
              : ""
          }
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={
            [
              description
                ? `${id}-description`
                : null,

              error
                ? `${id}-error`
                : null,
            ]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(event) =>
            onChange(
              event.target.valueAsNumber
            )
          }
          className={`
            w-full rounded-lg border
            bg-[#161B15] px-3 py-2.5
            text-sm text-[#F5F1E7]
            outline-none transition
            focus:border-[#C3B091]
            disabled:opacity-50
            disabled:cursor-not-allowed
            ${unit ? "pr-24" : ""}
            ${
              error
                ? "border-red-500/60"
                : "border-[#35402D]"
            }
          `}
        />

        {unit && (
          <span className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 text-xs text-[#9CA394]">
            {unit}
          </span>
        )}
      </div>

      {description && (
        <p
          id={`${id}-description`}
          className="text-xs text-[#9CA394]"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          className="text-xs text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// ========================================
// FIELD DIVIDER
// ========================================

export function LearningDivider() {
  return (
    <div className="border-t border-[#35402D]" />
  );
}
