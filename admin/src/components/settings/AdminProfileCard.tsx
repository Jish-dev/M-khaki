
import {
  ShieldCheck,
  Mail,
  Clock3,
  CalendarDays,
} from "lucide-react";

import type {
  AdminAccount,
} from "../../types/adminAccount";

import AdminAvatar from "../common/AdminAvatar";

// ========================================
// PROPS
// ========================================

interface AdminProfileCardProps {
  account: AdminAccount;

  formatDate: (
    value: string | null
  ) => string;
}

// ========================================
// PROFILE CARD
// ========================================

export default function AdminProfileCard({
  account,
  formatDate,
}: AdminProfileCardProps) {
  return (
    <section className="admin-panel overflow-hidden">

      {/* ========================================
          PROFILE HEADER
      ======================================== */}

      <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">

        {/* FIXED COMMANDER AVATAR */}

        <div className="relative w-fit shrink-0">

          <AdminAvatar size="xl" />

          {/* ACTIVE ACCOUNT INDICATOR */}

          {account.isActive && (
            <span
              className="
                absolute -bottom-1 -right-1
                flex h-7 w-7
                items-center justify-center
                rounded-full
                border-4 border-panel
                bg-emerald-600
              "
            >
              <ShieldCheck
                size={13}
                className="text-white"
              />
            </span>
          )}

        </div>

        {/* ========================================
            PROFILE INFORMATION
        ======================================== */}

        <div className="min-w-0 flex-1">

          {/* ADMIN NAME */}

          <div className="flex flex-wrap items-center gap-2">

            <h2
              className="
                break-words
                font-heading
                text-3xl
                font-semibold
                text-cream
              "
            >
              {account.name}
            </h2>

            <ShieldCheck
              size={18}
              className="shrink-0 text-khaki"
            />

          </div>

          {/* ADMIN EMAIL */}

          <div className="mt-1 flex items-center gap-2 text-sm text-muted">

            <Mail
              size={14}
              className="shrink-0"
            />

            <span className="break-all">
              {account.email}
            </span>

          </div>

          {/* ADMIN ROLE */}

          <div
            className="
              mt-3 inline-flex
              items-center gap-2
              rounded-md
              border border-khaki/15
              bg-khaki/5
              px-2.5 py-1.5
            "
          >
            <ShieldCheck
              size={12}
              className="text-khaki"
            />

            <span
              className="
                text-[10px]
                font-semibold
                uppercase
                tracking-widest
                text-khaki
              "
            >
              System Administrator
            </span>

          </div>

        </div>

        {/* ========================================
            ACCOUNT STATUS
        ======================================== */}

        <div
          className={`
            inline-flex w-fit
            shrink-0
            items-center gap-2
            rounded-full
            border px-3 py-1.5
            text-xs font-medium
            ${
              account.isActive
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : "border-red-500/20 bg-red-500/10 text-red-400"
            }
          `}
        >
          <span
            className={`
              h-1.5 w-1.5
              rounded-full
              ${
                account.isActive
                  ? "bg-emerald-400"
                  : "bg-red-400"
              }
            `}
          />

          {account.isActive
            ? "Active Account"
            : "Inactive Account"}

        </div>

      </div>

      {/* ========================================
          ACCOUNT METADATA
      ======================================== */}

      <div
        className="
          grid gap-4
          border-t border-white/5
          bg-black/5
          p-5
          sm:grid-cols-2
          sm:p-6
        "
      >
        {/* LAST SIGN-IN */}

        <div className="flex items-center gap-3">

          <div
            className="
              flex h-10 w-10
              shrink-0
              items-center justify-center
              rounded-lg
              bg-khaki/5
              text-khaki
            "
          >
            <Clock3 size={18} />
          </div>

          <div className="min-w-0">

            <p className="text-xs text-muted">
              Last sign-in
            </p>

            <p className="mt-1 text-sm font-medium text-cream">
              {formatDate(account.lastLogin)}
            </p>

          </div>

        </div>

        {/* ACCOUNT CREATED */}

        <div className="flex items-center gap-3">

          <div
            className="
              flex h-10 w-10
              shrink-0
              items-center justify-center
              rounded-lg
              bg-khaki/5
              text-khaki
            "
          >
            <CalendarDays size={18} />
          </div>

          <div className="min-w-0">

            <p className="text-xs text-muted">
              Account created
            </p>

            <p className="mt-1 text-sm font-medium text-cream">
              {formatDate(account.createdAt)}
            </p>

          </div>

        </div>

      </div>

    </section>
  );
}
