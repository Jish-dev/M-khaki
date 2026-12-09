import {
  CheckCircle2,
  Circle,
  ShieldCheck,
} from "lucide-react";

import type {
  PasswordRequirement,
} from "../../types/adminAccount";

// ========================================
// PROPS
// ========================================

interface PasswordRequirementsProps {
  requirements: PasswordRequirement[];
  score: number;
}

// ========================================
// PASSWORD REQUIREMENTS
// ========================================

export default function PasswordRequirements({
  requirements,
  score,
}: PasswordRequirementsProps) {
  const total = requirements.length;

  const allSatisfied =
    total > 0 && score === total;

  return (
    <div className="rounded-xl border border-white/5 bg-black/10 p-4">

      {/* Header */}

      <div className="flex items-center justify-between gap-3">

        <div className="flex items-center gap-2">

          <ShieldCheck
            size={16}
            className="text-khaki"
          />

          <h4 className="text-xs font-semibold text-cream">
            Password Requirements
          </h4>

        </div>

        <span
          className={`text-xs font-medium ${
            allSatisfied
              ? "text-emerald-400"
              : "text-muted"
          }`}
          aria-live="polite"
        >
          {score}/{total} satisfied
        </span>

      </div>

      {/* Progress indicator */}

      <div
        className="mt-3 flex gap-1.5"
        aria-hidden="true"
      >

        {requirements.map((requirement, index) => (
          <div
            key={requirement.id}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
              index < score
                ? allSatisfied
                  ? "bg-emerald-500"
                  : "bg-khaki"
                : "bg-white/5"
            }`}
          />
        ))}

      </div>

      {/* Requirements */}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">

        {requirements.map((requirement) => {
          const Icon = requirement.satisfied
            ? CheckCircle2
            : Circle;

          return (
            <div
              key={requirement.id}
              className="flex items-center gap-2"
            >

              <Icon
                size={14}
                className={`shrink-0 transition-colors ${
                  requirement.satisfied
                    ? "text-emerald-400"
                    : "text-muted/50"
                }`}
              />

              <span
                className={`text-xs transition-colors ${
                  requirement.satisfied
                    ? "text-emerald-400"
                    : "text-muted"
                }`}
              >
                {requirement.label}
              </span>

            </div>
          );
        })}

      </div>

      {allSatisfied && (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/10 bg-emerald-500/5 px-3 py-2.5"
        >

          <CheckCircle2
            size={14}
            className="shrink-0 text-emerald-400"
          />

          <p className="text-xs text-emerald-400">
            All password requirements are satisfied.
          </p>

        </div>
      )}

    </div>
  );
}