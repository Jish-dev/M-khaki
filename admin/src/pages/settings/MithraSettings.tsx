
import {
  useState,
  useEffect,
  useRef,
} from "react";

import { useBlocker } from "react-router-dom";

import {
  BrainCircuit,
  Settings2,
  Gauge,
  Activity,
  ShieldCheck,
  RefreshCw,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
} from "lucide-react";

import { motion } from "motion/react";

import {
  LearningSection,
  LearningToggle,
  LearningNumberField,
} from "../../components/settings/LearningFormControls";

import SettingsConfirmationDialog
  from "../../components/settings/SettingsConfirmationDialog";

import {
  getMithraSettings,
  updateMithraSettings,
  testMithraConnection,
} from "../../services/mithraSettingsService";

import { getApiError } from "../../services/api";

import type {
  MithraConfiguration,
  MithraSettingsData,
  MithraConnectionResult,
} from "../../types/mithraSettings";

function extractConfiguration(
  data: MithraSettingsData
): MithraConfiguration {
  return {
    enabled: data.enabled,
    model: data.model,
    timeout: data.timeout,
    maxOutputTokens: data.maxOutputTokens,
    dailyStudentLimit: data.dailyStudentLimit,
  };
}

function isIntegerInRange(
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

export default function MithraSettings() {
  const [settings, setSettings] =
    useState<MithraSettingsData | null>(null);

  const [form, setForm] =
    useState<MithraConfiguration | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [needsRefresh, setNeedsRefresh] =
    useState(false);

  const [confirmation, setConfirmation] =
    useState<"save" | "refresh" | null>(null);

  const [connection, setConnection] =
    useState<MithraConnectionResult | null>(null);

  const requestLock = useRef(false);

  const busy = loading || saving || testing;

  const isDirty = Boolean(
    settings &&
    form &&
    JSON.stringify(form) !==
      JSON.stringify(extractConfiguration(settings))
  );

  const isValid = Boolean(
    form &&
    /^[a-zA-Z0-9._-]{1,100}$/.test(form.model) &&
    isIntegerInRange(form.timeout, 10000, 180000) &&
    isIntegerInRange(form.maxOutputTokens, 2048, 32768) &&
    isIntegerInRange(form.dailyStudentLimit, 1, 500)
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

  function applySettings(data: MithraSettingsData) {
    setSettings(data);
    setForm(extractConfiguration(data));
    setNeedsRefresh(false);
    setConnection(null);
  }

  useEffect(() => {
    const controller = new AbortController();

    getMithraSettings(controller.signal)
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
              "Unable to load Mithra settings."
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

    window.addEventListener("beforeunload", handler);

    return () => {
      window.removeEventListener(
        "beforeunload",
        handler
      );
    };
  }, [isDirty, saving]);

  function updateForm(
    changes: Partial<MithraConfiguration>
  ) {
    if (busy || requestLock.current) return;

    setForm((current) =>
      current ? { ...current, ...changes } : current
    );

    setError("");
    setSuccess("");
    setConnection(null);
  }

  async function refresh() {
    if (busy || requestLock.current) return;

    requestLock.current = true;
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const data = await getMithraSettings();
      applySettings(data);
    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to refresh settings."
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
      const data = await updateMithraSettings({
        ...form,
        expectedVersion: settings.version,
      });

      applySettings(data);

      setSuccess(
        "Mithra AI configuration saved successfully."
      );
    } catch (err) {
      setNeedsRefresh(true);

      setError(
        getApiError(
          err,
          "Unable to confirm save. Refresh settings before retrying."
        )
      );
    } finally {
      requestLock.current = false;
      setSaving(false);
    }
  }

  async function testConnection() {
    if (
      busy ||
      isDirty ||
      needsRefresh ||
      requestLock.current
    ) return;

    requestLock.current = true;
    setTesting(true);
    setError("");
    setSuccess("");
    setConnection(null);

    try {
      const result = await testMithraConnection();
      setConnection(result);
    } catch (err) {
      setError(
        getApiError(
          err,
          "Gemini connection test failed."
        )
      );
    } finally {
      requestLock.current = false;
      setTesting(false);
    }
  }

  function reset() {
    if (!settings || busy) return;

    setForm(extractConfiguration(settings));
    setError("");
    setSuccess("");
    setConnection(null);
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
          className="mx-auto text-red-400"
          size={32}
        />

        <p className="mt-3 text-sm text-red-300">
          {error || "Configuration unavailable."}
        </p>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={busy}
          className="mt-4 rounded-lg bg-[#C3B091] px-4 py-2 text-sm font-semibold text-[#161B15]"
        >
          Try Again
        </button>
      </div>
    );
  }

  const cards = [
    {
      label: "AI Provider",
      value: "Google Gemini",
    },
    {
      label: "Service Policy",
      value: form.enabled ? "Enabled" : "Disabled",
    },
    {
      label: "Daily Student Limit",
      value: `${form.dailyStudentLimit} Requests`,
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
            <BrainCircuit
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
              Mithra AI Configuration
            </h1>

            <p className="mt-1 text-xs text-[#9CA394]">
              Manage platform-wide AI services.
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
                Refresh the saved configuration before
                attempting another update.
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
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-xl border border-[#35402D] bg-[#20271E] p-4"
          >
            <p className="text-xs text-[#9CA394]">
              {card.label}
            </p>

            <h3 className="mt-3 text-xl font-semibold text-[#F5F1E7]">
              {card.value}
            </h3>
          </div>
        ))}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        {/* SERVICE CONFIGURATION */}

        <LearningSection
          title="AI Service Configuration"
          description="Manage Mithra AI availability and model."
          icon={Settings2}
        >
          <LearningToggle
            label="Enable Mithra AI"
            description="Allow AI generation requests."
            checked={form.enabled}
            disabled={busy}
            onChange={(enabled) =>
              updateForm({ enabled })
            }
          />

          <div>
            <p className="mb-2 text-sm font-medium text-[#F5F1E7]">
              AI Provider
            </p>

            <div className="rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-3 text-sm text-[#9CA394]">
              Google Gemini
            </div>
          </div>

          <div>
            <label
              htmlFor="mithra-model"
              className="mb-2 block text-sm font-medium text-[#F5F1E7]"
            >
              AI Model
            </label>

            <input
              id="mithra-model"
              value={form.model}
              maxLength={100}
              disabled={busy}
              aria-invalid={
                !/^[a-zA-Z0-9._-]{1,100}$/.test(form.model)
              }
              onChange={(event) =>
                updateForm({
                  model: event.target.value,
                })
              }
              className="w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-3 text-sm text-[#F5F1E7] outline-none focus:border-[#C3B091]"
            />

            <p className="mt-2 text-xs text-[#9CA394]">
              Enter a supported Gemini model identifier.
            </p>
          </div>

          <div className="rounded-lg border border-[#35402D] bg-[#161B15] p-3">
            <div className="flex items-center gap-2">
              <LockKeyhole
                size={16}
                className="text-[#C3B091]"
              />

              <p className="text-sm font-medium text-[#F5F1E7]">
                API Key
              </p>
            </div>

            <p className="mt-2 text-sm text-[#9CA394]">
              {settings.apiKeyConfigured
                ? "Configured on server"
                : "Not configured"}
            </p>

            <p className="mt-1 text-xs text-[#9CA394]">
              Managed securely through environment variables.
            </p>
          </div>
        </LearningSection>

        {/* PERFORMANCE */}

        <LearningSection
          title="Usage & Performance"
          description="Manage AI resource configuration."
          icon={Gauge}
        >
          <LearningNumberField
            label="Request Timeout"
            value={form.timeout / 1000}
            min={10}
            max={180}
            unit="seconds"
            disabled={busy}
            onChange={(value) =>
              updateForm({
                timeout: value * 1000,
              })
            }
          />

          <LearningNumberField
            label="Maximum Output Tokens"
            value={form.maxOutputTokens}
            min={2048}
            max={32768}
            unit="tokens"
            disabled={busy}
            onChange={(maxOutputTokens) =>
              updateForm({ maxOutputTokens })
            }
          />

          <LearningNumberField
            label="Daily Student Limit"
            value={form.dailyStudentLimit}
            min={1}
            max={500}
            unit="requests"
            disabled={busy}
            description="Enforcement pending student authentication integration."
            onChange={(dailyStudentLimit) =>
              updateForm({ dailyStudentLimit })
            }
          />
        </LearningSection>
      </div>

      {/* CONNECTION */}

      <LearningSection
        title="Connection Status"
        description="Verify access to the saved Gemini model."
        icon={Activity}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#F5F1E7]">
              {connection
                ? "Model connection successful"
                : "Connection not tested"}
            </p>

            <p className="mt-1 text-xs text-[#9CA394]">
              {connection
                ? `${connection.model} · ${connection.responseTime} ms`
                : "Check provider authentication and model availability."}
            </p>
          </div>

          <button
            type="button"
            disabled={
              busy ||
              isDirty ||
              needsRefresh ||
              !settings.apiKeyConfigured
            }
            onClick={() => void testConnection()}
            className="inline-flex items-center gap-2 rounded-lg border border-[#829B72]/40 bg-[#35402D]/40 px-4 py-2.5 text-xs font-semibold text-[#C3B091] disabled:opacity-50"
          >
            {testing ? (
              <LoaderCircle
                size={16}
                className="animate-spin"
              />
            ) : (
              <Activity size={16} />
            )}

            {testing
              ? "Testing..."
              : "Test Connection"}
          </button>
        </div>

        {isDirty && (
          <p className="text-xs text-[#9CA394]">
            Save configuration changes before testing.
          </p>
        )}
      </LearningSection>

      {/* VALIDATION */}

      {!isValid && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/25 p-3 text-xs text-red-400"
        >
          Enter a valid model identifier and values
          within the specified limits.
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
              : `Configuration version ${settings.version}`}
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

      {/* CONFIRMATIONS */}

      <SettingsConfirmationDialog
        open={
          confirmation !== null &&
          blocker.state !== "blocked"
        }
        title={
          confirmation === "save"
            ? "Save Mithra Configuration?"
            : "Refresh Configuration?"
        }
        description={
          confirmation === "save"
            ? "Changes will apply to subsequent AI requests across the platform."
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
        title="Leave Mithra Settings?"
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
          if (blocker.state === "blocked" && !busy) {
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
