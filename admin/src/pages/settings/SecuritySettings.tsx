import {
  useState,
  useEffect,
  useRef,
} from "react";


import { useBlocker } from "react-router-dom";

import {
ShieldCheck,
LockKeyhole,
KeyRound,
Users,
RefreshCw,
Save,
LoaderCircle,
AlertCircle,
CheckCircle2,
Clock3,
} from "lucide-react";

import { motion } from "motion/react";

import {
LearningSection,
LearningNumberField,
} from "../../components/settings/LearningFormControls";

import SettingsConfirmationDialog
from "../../components/settings/SettingsConfirmationDialog";

import {
getSecuritySettings,
updateSecuritySettings,
} from "../../services/securitySettingsService";

import { getApiError } from "../../services/api";

import type {
SecurityConfiguration,
SecuritySettingsData,
} from "../../types/securitySettings";

function extractConfiguration(
settings: SecuritySettingsData
): SecurityConfiguration {
return {
sessionHours: settings.sessionHours,
maxLoginAttempts: settings.maxLoginAttempts,
loginWindowMinutes: settings.loginWindowMinutes,
minimumPasswordLength:
settings.minimumPasswordLength,
};
}

function validNumber(
value: number,
min: number,
max: number
) {
return (
Number.isInteger(value) &&
value >= min &&
value <= max
);
}

export default function SecuritySettings() {
const [settings, setSettings] =
useState<SecuritySettingsData | null>(null);

const [form, setForm] =
useState<SecurityConfiguration | null>(null);

const [loading, setLoading] = useState(true);
const [saving, setSaving] = useState(false);

const [error, setError] = useState("");
const [success, setSuccess] = useState("");

const [needsRefresh, setNeedsRefresh] =
useState(false);

const [confirmation, setConfirmation] =
useState<"save" | "refresh" | null>(null);

const requestLock = useRef(false);

const busy = loading || saving;

const isDirty = Boolean(
settings &&
form &&
JSON.stringify(form) !==
JSON.stringify(extractConfiguration(settings))
);

const isValid = Boolean(
form &&
validNumber(form.sessionHours, 1, 720) &&
validNumber(form.maxLoginAttempts, 3, 20) &&
validNumber(form.loginWindowMinutes, 5, 60) &&
validNumber(form.minimumPasswordLength, 12, 64)
);

const canSave =
isDirty &&
isValid &&
!busy &&
!needsRefresh;

const blocker = useBlocker(
({ currentLocation, nextLocation }) =>
(
currentLocation.pathname !==
nextLocation.pathname ||
currentLocation.search !==
nextLocation.search
) &&
(isDirty || busy)
);

function applySettings(
data: SecuritySettingsData
) {
setSettings(data);
setForm(extractConfiguration(data));
setNeedsRefresh(false);
}

useEffect(() => {
const controller = new AbortController();

getSecuritySettings(controller.signal)
.then((data) => {
if (!controller.signal.aborted) {
applySettings(data);
}
})
.catch((err) => {
if (!controller.signal.aborted) {
setError(
getApiError(
err,
"Unable to load security settings."
)
);
}
})
.finally(() => {
if (!controller.signal.aborted) {
setLoading(false);
}
});

return () => controller.abort();
}, []);

useEffect(() => {
if (!isDirty && !saving) return;

const handler = (event: BeforeUnloadEvent) => {
event.preventDefault();
event.returnValue = "";
};

window.addEventListener(
"beforeunload",
handler
);

return () => {
window.removeEventListener(
"beforeunload",
handler
);
};
}, [isDirty, saving]);

function updateForm(
changes: Partial<SecurityConfiguration>
) {
if (busy || requestLock.current) return;

setForm((current) =>
current
? { ...current, ...changes }
: current
);

setError("");
setSuccess("");
}

async function refresh() {
if (busy || requestLock.current) return;

requestLock.current = true;
setLoading(true);
setError("");
setSuccess("");

try {
const data = await getSecuritySettings();
applySettings(data);
} catch (err) {
setError(
getApiError(
err,
"Unable to refresh security settings."
)
);
} finally {
requestLock.current = false;
setLoading(false);
}
}

async function save() {
if (
!settings ||
!form ||
!canSave ||
requestLock.current
) return;

requestLock.current = true;
setSaving(true);
setError("");
setSuccess("");

try {
const data =
await updateSecuritySettings({
...form,
expectedVersion: settings.version,
});

applySettings(data);

setSuccess(
"Security configuration saved successfully."
);
} catch (err) {
setNeedsRefresh(true);

setError(
getApiError(
err,
"Unable to confirm security configuration update."
)
);
} finally {
requestLock.current = false;
setSaving(false);
}
}

function reset() {
if (!settings || busy) return;

setForm(extractConfiguration(settings));
setError("");
setSuccess("");
}

if (loading && !form) {
return (
<div className="flex min-h-[400px] items-center justify-center">
<LoaderCircle
          size={30}
          className="animate-spin text-[#C3B091]"
        />
</div>
);
}

if (!settings || !form) {
return (
<div className="rounded-xl border border-[#35402D] bg-[#20271E] p-8 text-center">
<AlertCircle
          size={32}
          className="mx-auto text-red-400"
        />

<p className="mt-3 text-sm text-red-300">
{error || "Security configuration unavailable."}
</p>

<button
type="button"
disabled={busy}
onClick={() => void refresh()}
className="mt-4 rounded-lg bg-[#C3B091] px-4 py-2 text-sm font-semibold text-[#161B15]"
>
Try Again
</button>
</div>
);
}

const overview = [
  {
    label: "Session Duration",
    value: form.sessionHours + " Hours",
    icon: Clock3,
  },
  {
    label: "Login Attempt Limit",
    value: form.maxLoginAttempts + " Attempts",
    icon: LockKeyhole,
  },
  {
    label: "Minimum Password",
    value: form.minimumPasswordLength + " Characters",
    icon: KeyRound,
  },
];

return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 pb-4"
    >
      {/* HEADER */}

<div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
            <ShieldCheck
              size={24}
              className="text-[#C3B091]"
            />
          </div>

<div>
            <h1
              className="text-2xl font-bold uppercase tracking-wide text-[#F5F1E7]"
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
              }}
            >
              Security Settings
            </h1>

<p className="mt-1 text-xs text-[#9CA394]">
              Manage authentication and platform security.
            </p>
          </div>
        </div>

<button
          type="button"
          disabled={busy}
          onClick={() =>
            isDirty
              ? setConfirmation("refresh")
              : void refresh()
          }
          className="inline-flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-4 py-2.5 text-xs text-[#C3B091] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* FEEDBACK */}

{error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/5 p-4 text-sm text-red-300"
        >
          <AlertCircle size={18} className="shrink-0" />

<div>
            {error}

{needsRefresh && (
              <p className="mt-2 text-xs">
                Refresh configuration before retrying.
              </p>
            )}
          </div>
        </div>
      )}

{success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-[#829B72]/30 bg-[#35402D]/40 p-4 text-sm text-[#C3B091]"
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {/* OVERVIEW */}

<div className="grid gap-3 sm:grid-cols-3">
        {overview.map((item) => {
          const Icon = item.icon;

return (
            <div
              key={item.label}
              className="rounded-xl border border-[#35402D] bg-[#20271E] p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-[#9CA394]">
                  {item.label}
                </p>

<Icon
                  size={16}
                  className="text-[#C3B091]"
                />
              </div>

<h3 className="mt-3 text-xl font-semibold text-[#F5F1E7]">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>

<div className="grid items-start gap-5 xl:grid-cols-2">
        {/* AUTHENTICATION */}

<LearningSection
          title="Authentication Policy"
          description="Configure session and login restrictions."
          icon={LockKeyhole}
        >
          <LearningNumberField
            label="Session Duration"
            description="Applies to newly issued login tokens."
            value={form.sessionHours}
            min={1}
            max={720}
            unit="hours"
            disabled={busy}
            onChange={(sessionHours) =>
              updateForm({ sessionHours })
            }
          />

<LearningNumberField
            label="Maximum Login Attempts"
            description="Failed login requests allowed per IP address."
            value={form.maxLoginAttempts}
            min={3}
            max={20}
            unit="attempts"
            disabled={busy}
            onChange={(maxLoginAttempts) =>
              updateForm({ maxLoginAttempts })
            }
          />

<LearningNumberField
            label="Login Restriction Window"
            description="Time window used by the login rate limiter."
            value={form.loginWindowMinutes}
            min={5}
            max={60}
            unit="minutes"
            disabled={busy}
            onChange={(loginWindowMinutes) =>
              updateForm({ loginWindowMinutes })
            }
          />

<div className="rounded-lg border border-[#35402D] bg-[#161B15] p-3 text-xs leading-relaxed text-[#9CA394]">
            Existing sessions remain valid until their
            original expiration or session revocation.
          </div>
        </LearningSection>

        {/* PASSWORD POLICY */}

<LearningSection
          title="Password Policy"
          description="Configure requirements for new passwords."
          icon={KeyRound}
        >
          <LearningNumberField
            label="Minimum Password Length"
            value={form.minimumPasswordLength}
            min={12}
            max={64}
            unit="characters"
            disabled={busy}
            onChange={(minimumPasswordLength) =>
              updateForm({ minimumPasswordLength })
            }
          />

<div className="space-y-3 rounded-lg border border-[#35402D] bg-[#161B15] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#C3B091]">
              Required Password Rules
            </p>

{[
              "Uppercase letter",
              "Lowercase letter",
              "Numeric character",
              "Special character",
              "Maximum 72 UTF-8 bytes",
            ].map((rule) => (
              <div
                key={rule}
                className="flex items-center gap-2 text-sm text-[#9CA394]"
              >
                <CheckCircle2
                  size={15}
                  className="text-[#829B72]"
                />

{rule}
              </div>
            ))}
          </div>

<p className="text-xs leading-relaxed text-[#9CA394]">
            Existing passwords remain valid.
            Updated requirements apply when changing
            or resetting passwords.
          </p>
        </LearningSection>
      </div>

      {/* PLATFORM ACCESS */}

<LearningSection
        title="Platform Access Control"
        description="Current platform access restrictions."
        icon={Users}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#F5F1E7]">
              Public Student Registration
            </p>

<p className="mt-1 text-xs text-[#9CA394]">
              Registration remains unavailable until
              student authentication is completed.
            </p>
          </div>

<div className="flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2 text-xs text-[#9CA394]">
            <LockKeyhole size={14} />
            Disabled
          </div>
        </div>

        <div className="border-t border-[#35402D]" />

<div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-[#F5F1E7]">
              Student Maintenance Mode
            </p>

<p className="mt-1 text-xs text-[#9CA394]">
              Requires protected student routes and
              data isolation.
            </p>
          </div>

<div className="flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2 text-xs text-[#9CA394]">
            <LockKeyhole size={14} />
            Pending
          </div>
        </div>
      </LearningSection>

      {/* SYSTEM PROTECTION */}

<LearningSection
        title="System Protection"
        description="Existing server-side security mechanisms."
        icon={ShieldCheck}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              label: "Password Hashing",
              value: "bcrypt · 12 rounds",
            },
            {
              label: "Token Algorithm",
              value: "JWT · HS256",
            },
            {
              label: "Session Revocation",
              value: "Token version validation",
            },
            {
              label: "Access Control",
              value: "Role-based authorization",
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#35402D] bg-[#161B15] p-3"
            >
              <p className="text-xs text-[#9CA394]">
                {item.label}
              </p>

<p className="mt-2 text-sm font-medium text-[#F5F1E7]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </LearningSection>

{!isValid && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/25 p-3 text-xs text-red-400"
        >
          Enter whole numbers within the permitted ranges.
        </p>
      )}

      {/* SAVE BAR */}

<div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#35402D] bg-[#20271E] p-4 shadow-lg">
        <div className="flex items-center gap-2 text-xs text-[#9CA394]">
          <ShieldCheck
            size={16}
            className="text-[#829B72]"
          />

{needsRefresh
  ? "Refresh required"
  : isDirty
    ? "Unsaved changes"
    : "Configuration version " + settings.version}
</div>

<div className="flex items-center gap-2">
<button
type="button"
disabled={!isDirty || busy}
onClick={reset}
className="rounded-lg border border-[#35402D] px-4 py-2.5 text-xs text-[#9CA394] disabled:opacity-50"
>
Reset
</button>

<button
type="button"
disabled={!canSave}
onClick={() => setConfirmation("save")}
className="inline-flex items-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-xs font-semibold text-[#161B15] disabled:opacity-50"
>
{saving ? (
<LoaderCircle
                size={15}
                className="animate-spin"
              />
) : (
<Save size={15} />
)}

Save Configuration
</button>
</div>
</div>

{/* CONFIRMATION */}

<SettingsConfirmationDialog
open={
confirmation !== null &&
blocker.state !== "blocked"
}
title={
confirmation === "save"
? "Save Security Configuration?"
: "Refresh Configuration?"
}
description={
confirmation === "save"
? "Changes will affect subsequent authentication and password update requests."
: "Unsaved changes will be discarded."
}
confirmLabel={
confirmation === "save"
? "Save Configuration"
: "Refresh"
}
confirmDisabled={
busy ||
(confirmation === "save" && !canSave)
}
destructive={confirmation === "refresh"}
onConfirm={() => {
const action = confirmation;
setConfirmation(null);

if (action === "save") void save();
if (action === "refresh") void refresh();
}}
onCancel={() => setConfirmation(null)}
/>

<SettingsConfirmationDialog
open={blocker.state === "blocked"}
title="Leave Security Settings?"
description={
busy
? "Wait for the current request to finish."
: "Unsaved changes will be discarded."
}
confirmLabel="Leave Page"
cancelLabel="Stay on Page"
destructive
confirmDisabled={busy}
onConfirm={() => {
if (
blocker.state === "blocked" &&
!busy
) {
setConfirmation(null);
blocker.proceed();
}
}}
onCancel={() => {
if (blocker.state === "blocked") {
blocker.reset();
}
}}
/>
</motion.div>
);
}