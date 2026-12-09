
import type {
  ReactNode,
} from "react";

import type {
  LucideIcon,
} from "lucide-react";

interface SettingsSectionProps {
  title: string;

  description?: string;

  icon?: LucideIcon;

  action?: ReactNode;

  children: ReactNode;

  className?: string;
}

export default function SettingsSection({
  title,
  description,
  icon: Icon,
  action,
  children,
  className = "",
}: SettingsSectionProps) {
  return (
    <section
      className={`
        overflow-hidden rounded-2xl
        border border-white/[0.07]
        bg-[#20271E]
        ${className}
      `}
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.06] p-5 sm:p-6">
        <div className="flex min-w-0 items-start gap-3">
          {Icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C3B091]/10 bg-[#C3B091]/10">
              <Icon
                size={19}
                strokeWidth={1.8}
                className="text-[#C3B091]"
              />
            </div>
          )}

          <div className="min-w-0">
            <h3 className="text-base font-semibold text-[#F5F1E7]">
              {title}
            </h3>

            {description && (
              <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
                {description}
              </p>
            )}
          </div>
        </div>

        {action}
      </div>

      <div className="p-5 sm:p-6">
        {children}
      </div>
    </section>
  );
}
