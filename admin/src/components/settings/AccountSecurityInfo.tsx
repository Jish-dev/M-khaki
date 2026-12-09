import {
  ShieldCheck,
  LockKeyhole,
  Fingerprint,
  Clock3,
  Info,
} from "lucide-react";

import type {
  AdminAccount,
} from "../../types/adminAccount";

// ========================================
// PROPS
// ========================================

interface AccountSecurityInfoProps {
  account: AdminAccount;

  formatDate: (
    value: string | null
  ) => string;
}

// ========================================
// SECURITY FEATURES
// ========================================

const securityFeatures = [
  {
    id: "authentication",
    icon: Fingerprint,
    title: "JWT Authentication",
    description:
      "Protected account access using signed authentication tokens.",
  },
  {
    id: "password",
    icon: LockKeyhole,
    title: "Password Protection",
    description:
      "Passwords are securely hashed before being stored.",
  },
  {
    id: "session",
    icon: ShieldCheck,
    title: "Session Revocation",
    description:
      "Previous authentication tokens become invalid after a password change.",
  },
];

// ========================================
// ACCOUNT SECURITY INFORMATION
// ========================================

export default function AccountSecurityInfo({
  account,
  formatDate,
}: AccountSecurityInfoProps) {
  return (
    <section className="admin-panel p-5 sm:p-6">

      {/* Header */}

      <div className="flex items-start gap-3">

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-khaki/10 bg-khaki/5">

          <ShieldCheck
            size={22}
            className="text-khaki"
          />

        </div>

        <div>

          <h2 className="font-heading text-2xl font-semibold text-cream">
            Account Security
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Security mechanisms configured for your administrator account.
          </p>

        </div>

      </div>

      {/* Security features */}

      <div className="mt-6 divide-y divide-white/5">

        {securityFeatures.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.id}
              className="flex items-start gap-3 py-4 first:pt-0"
            >

              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5">

                <Icon
                  size={17}
                  className="text-khaki"
                />

              </div>

              <div className="min-w-0 flex-1">

                <h3 className="text-sm font-medium text-cream">
                  {feature.title}
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {feature.description}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Last password change */}

      <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/5 bg-black/10 p-4">

        <Clock3
          size={18}
          className="shrink-0 text-khaki"
        />

        <div>

          <p className="text-xs text-muted">
            Last password change
          </p>

          <p className="mt-1 text-sm font-medium text-cream">
            {account.passwordChangedAt
              ? formatDate(
                  account.passwordChangedAt
                )
              : "No recorded password change"}
          </p>

        </div>

      </div>

      {/* Security notice */}

      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-khaki/10 bg-khaki/5 p-3">

        <Info
          size={15}
          className="mt-0.5 shrink-0 text-khaki"
        />

        <p className="text-xs leading-relaxed text-muted">
          Never share your administrator password.
          Use a unique password and keep your
          account credentials secure.
        </p>

      </div>

    </section>
  );
}