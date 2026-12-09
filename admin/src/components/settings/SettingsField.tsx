
import {
  useId,
} from "react";

import type {
  ReactNode,
} from "react";

import {
  AlertCircle,
} from "lucide-react";

interface SettingsFieldProps {
  label: string;

  description?: string;

  error?: string;

  required?: boolean;

  children: (
    fieldId: string,
    descriptionId: string
  ) => ReactNode;

  className?: string;
}

export const SETTINGS_INPUT_CLASS = `
  w-full rounded-xl
  border border-white/10
  bg-[#161B15]
  px-4 py-3
  text-sm text-[#F5F1E7]
  outline-none
  transition-colors
  placeholder:text-[#9CA394]/40
  focus:border-[#C3B091]/60
  focus:ring-2
  focus:ring-[#C3B091]/5
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

export default function SettingsField({
  label,
  description,
  error,
  required = false,
  children,
  className = "",
}: SettingsFieldProps) {
  const fieldId = useId();

  const descriptionId =
    `${fieldId}-description`;

  return (
    <div
      className={`min-w-0 space-y-2 ${className}`}
    >
      <label
        htmlFor={fieldId}
        className="block text-xs font-medium text-[#F5F1E7]/85"
      >
        {label}

        {required && (
          <span className="ml-1 text-[#C3B091]">
            *
          </span>
        )}
      </label>

      {children(
        fieldId,
        descriptionId
      )}

      <div id={descriptionId}>
        {error ? (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs leading-relaxed text-red-400"
          >
            <AlertCircle
              size={13}
              className="mt-0.5 shrink-0"
            />

            {error}
          </p>
        ) : description ? (
          <p className="text-xs leading-relaxed text-[#9CA394]">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
