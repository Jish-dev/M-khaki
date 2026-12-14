
import {
  GraduationCap,
  Mail,
  Clock3,
  CalendarDays,
  ShieldCheck,
  KeyRound,
} from "lucide-react";

import type {
  StudentAccount,
} from "../../types/studentAccount";

interface Props {
  account: StudentAccount;
  formatDate: (value: string | null) => string;
}

export default function StudentProfileCard({
  account,
  formatDate,
}: Props) {
  const metadata = [
    {
      label: "Last sign-in",
      value: account.lastLogin,
      icon: Clock3,
    },
    {
      label: "Account created",
      value: account.createdAt,
      icon: CalendarDays,
    },
    {
      label: "Password last changed",
      value: account.passwordChangedAt,
      icon: KeyRound,
    },
  ];

  return (
    <section className="admin-panel overflow-hidden">
      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="relative w-fit shrink-0">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-khaki/20 bg-khaki/10 text-khaki">
            <GraduationCap size={36} />
          </div>

          {account.isActive && (
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-4 border-panel bg-emerald-600">
              <ShieldCheck
                size={13}
                className="text-white"
              />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="break-words font-heading text-3xl font-semibold text-cream">
            {account.name}
          </h2>

          <div className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Mail size={14} className="shrink-0" />
            <span className="break-all">
              {account.email}
            </span>
          </div>

          <span className="mt-3 inline-flex rounded-md border border-khaki/15 bg-khaki/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-khaki">
            PSC Aspirant
          </span>
        </div>

        <div
          className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
            account.isActive
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : "border-red-500/20 bg-red-500/10 text-red-400"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${
            account.isActive
              ? "bg-emerald-400"
              : "bg-red-400"
          }`} />

          {account.isActive
            ? "Active Account"
            : "Inactive Account"}
        </div>
      </div>

      <div className="grid gap-5 border-t border-white/5 bg-black/5 p-5 sm:grid-cols-2 sm:p-6 2xl:grid-cols-3">
        {metadata.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-khaki/5 text-khaki">
              <item.icon size={18} />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-muted">
                {item.label}
              </p>
              <p className="mt-1 text-sm font-medium text-cream">
                {formatDate(item.value)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
