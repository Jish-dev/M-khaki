import {
  Activity,
  Server,
  Database,
  ShieldCheck,
  Sparkles,
  Clock3,
  Zap,
  MemoryStick,
  RefreshCw,
  CircleCheck,
  AlertTriangle,
  CircleX,
  Info,
  LoaderCircle,
  Wifi,
  Power,
  type LucideIcon,
} from "lucide-react";

import { motion } from "motion/react";
import { Link } from "react-router-dom";

import useSystemHealth
  from "../../hooks/useSystemHealth";

import usePlatformSettings
  from "../../hooks/usePlatformSettings";

import type {
  ServiceStatus,
} from "../../types/systemHealth";

// ========================================
// FORMAT UTILITIES
// ========================================

function formatMemory(bytes: number) {
  return (
    (bytes / 1024 / 1024).toFixed(1) +
    " MB"
  );
}

function formatUptime(seconds: number) {
  const days = Math.floor(
    seconds / 86400
  );

  const hours = Math.floor(
    (seconds % 86400) / 3600
  );

  const minutes = Math.floor(
    (seconds % 3600) / 60
  );

  if (days > 0) {
    return days + "d " + hours + "h";
  }

  if (hours > 0) {
    return hours + "h " + minutes + "m";
  }

  return minutes + "m";
}

// ========================================
// STATUS CONFIGURATION
// ========================================

const statusConfig: Record<
  ServiceStatus,
  {
    label: string;
    color: string;
    icon: LucideIcon;
  }
> = {
  operational: {
    label: "Operational",
    color: "text-emerald-400",
    icon: CircleCheck,
  },

  configured: {
    label: "Configured",
    color: "text-emerald-400",
    icon: CircleCheck,
  },

  degraded: {
    label: "Degraded",
    color: "text-amber-400",
    icon: AlertTriangle,
  },

  unavailable: {
    label: "Unavailable",
    color: "text-red-400",
    icon: CircleX,
  },

  disabled: {
    label: "Disabled",
    color: "text-zinc-400",
    icon: Power,
  },

  unknown: {
    label: "Unknown",
    color: "text-zinc-400",
    icon: Info,
  },
};

const serviceIcons: Record<
  string,
  LucideIcon
> = {
  api: Server,
  database: Database,
  authentication: ShieldCheck,
  mithra: Sparkles,
};

// ========================================
// STATUS INDICATOR
// ========================================

function StatusIndicator({
  status,
}: {
  status: ServiceStatus;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={
        "inline-flex items-center gap-1.5 " +
        "text-xs font-medium " +
        config.color
      }
    >
      <Icon size={14} />

      {config.label}
    </span>
  );
}

// ========================================
// METRIC CARD
// ========================================

function MetricCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-xl border border-[#35402D] bg-[#20271E] p-4">
      <div className="mb-4 flex items-center justify-between">
        <div className="rounded-lg bg-[#C3B091]/10 p-2.5">
          <Icon
            size={19}
            className="text-[#C3B091]"
          />
        </div>
      </div>

      <p className="text-xs text-[#9CA394]">
        {label}
      </p>

      <h3 className="mt-1 text-2xl font-semibold text-[#F5F1E7]">
        {value}
      </h3>

      <p className="mt-2 text-xs text-[#9CA394]">
        {description}
      </p>
    </div>
  );
}

// ========================================
// INFORMATION ROW
// ========================================

function InformationRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#35402D]/60 py-3 last:border-0">
      <span className="text-sm text-[#9CA394]">
        {label}
      </span>

      <span className="break-all text-right text-sm font-medium text-[#F5F1E7]">
        {value}
      </span>
    </div>
  );
}

// ========================================
// SYSTEM HEALTH PAGE
// ========================================

export default function SystemHealth() {
  const {
    health,
    loading,
    refreshing,
    autoRefresh,
    error,
    latency,
    setAutoRefresh,
    refresh,
  } = useSystemHealth();

  const { regional } =
    usePlatformSettings();

  const isOperational =
    health?.status === "operational" &&
    !error;

  const database =
    health?.services.find(
      (service) =>
        service.id === "database"
    );

  const lastChecked = health
    ? new Intl.DateTimeFormat(
        "en-IN",
        {
          timeZone: regional.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }
      ).format(
        new Date(health.checkedAt)
      )
    : "Not checked";

  // ========================================
  // INITIAL LOADING
  // ========================================

  if (loading && !health) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle
          size={30}
          className="animate-spin text-[#C3B091]"
        />

        <p className="text-sm text-[#9CA394]">
          Checking system health...
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* ==================================
          PAGE HEADER
      ================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#35402D] bg-[#20271E] p-3">
            <Activity
              size={24}
              className="text-[#C3B091]"
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold uppercase tracking-wide text-[#F5F1E7]">
              System Health
            </h1>

            <p className="mt-1 text-sm text-[#9CA394]">
              Monitor platform infrastructure
              and service availability.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => void refresh()}
          className="flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-4 py-2.5 text-sm font-medium text-[#C3B091] transition hover:border-[#C3B091] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              refreshing
                ? "animate-spin"
                : ""
            }
          />

          {refreshing
            ? "Checking..."
            : "Refresh"}
        </button>
      </div>

      {/* ==================================
          ERROR MESSAGE
      ================================== */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-4"
        >
          <AlertTriangle
            size={19}
            className="mt-0.5 shrink-0 text-red-400"
          />

          <div>
            <p className="text-sm font-medium text-red-400">
              Health check failed
            </p>

            <p className="mt-1 text-sm text-[#9CA394]">
              {error}
            </p>

            {health && (
              <p className="mt-2 text-xs text-amber-400">
                Displaying last successful
                health report. Data may be stale.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ==================================
          OVERALL SYSTEM STATUS
      ================================== */}

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#35402D] bg-[#20271E] p-5">
        <div
          className={
            "rounded-full p-3 " +
            (isOperational
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-amber-500/10 text-amber-400")
          }
        >
          {isOperational ? (
            <ShieldCheck size={28} />
          ) : (
            <AlertTriangle size={28} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2
            className={
              "text-lg font-semibold " +
              (isOperational
                ? "text-emerald-400"
                : "text-amber-400")
            }
          >
            {error
              ? "Current Status Unknown"
              : isOperational
                ? "Monitored Systems Operational"
                : health
                  ? "System Requires Attention"
                  : "System Status Unknown"}
          </h2>

          <p className="mt-1 text-sm text-[#9CA394]">
            {isOperational
              ? "Monitored services are responding or configured."
              : "Review the service diagnostics below."}
          </p>
        </div>

        <StatusIndicator
          status={
            error
              ? "unknown"
              : health?.status || "unknown"
          }
        />
      </div>

      {health && (
        <>
          {/* ==============================
              OVERVIEW METRICS
          ============================== */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="API Response"
              value={
                latency === null
                  ? "—"
                  : latency + " ms"
              }
              description="Client request duration"
              icon={Zap}
            />

            <MetricCard
              label="Server Uptime"
              value={formatUptime(
                health.uptimeSeconds
              )}
              description="Current backend process"
              icon={Clock3}
            />

            <MetricCard
              label="Heap Usage"
              value={
                health.memory
                  .heapUsagePercentage + "%"
              }
              description="Allocated JavaScript heap"
              icon={MemoryStick}
            />

            <MetricCard
              label="Database"
              value={
                database?.status ===
                "operational"
                  ? "Connected"
                  : "Unavailable"
              }
              description={
                database?.responseTime !==
                undefined
                  ? database.responseTime +
                    " ms ping"
                  : "MongoDB health check"
              }
              icon={Database}
            />
          </div>

          {/* ==============================
              SERVICE STATUS
          ============================== */}

          <section className="rounded-xl border border-[#35402D] bg-[#20271E]">
            <div className="flex items-center gap-2.5 border-b border-[#35402D] p-5">
              <Server
                size={19}
                className="text-[#C3B091]"
              />

              <h2 className="font-semibold text-[#F5F1E7]">
                Service Status
              </h2>
            </div>

            <div className="divide-y divide-[#35402D]/60 px-5">
              {health.services.map(
                (service) => {
                  const Icon =
                    serviceIcons[
                      service.id
                    ] || Activity;

                  return (
                    <div
                      key={service.id}
                      className="flex items-center gap-3 py-4"
                    >
                      <div className="rounded-lg bg-[#161B15] p-2.5">
                        <Icon
                          size={19}
                          className="text-[#C3B091]"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-[#F5F1E7]">
                          {service.name}
                        </p>

                        <p className="mt-1 text-xs text-[#9CA394]">
                          {
                            service.description
                          }
                        </p>
                      </div>

                      <StatusIndicator
                        status={
                          service.status
                        }
                      />
                    </div>
                  );
                }
              )}
            </div>
          </section>

          {/* ==============================
              MEMORY & SYSTEM INFORMATION
          ============================== */}

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-xl border border-[#35402D] bg-[#20271E]">
              <div className="flex items-center gap-2.5 border-b border-[#35402D] p-5">
                <MemoryStick
                  size={19}
                  className="text-[#C3B091]"
                />

                <h2 className="font-semibold text-[#F5F1E7]">
                  Memory Usage
                </h2>
              </div>

              <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <span className="text-sm text-[#9CA394]">
                    Heap Memory
                  </span>

                  <span className="text-xs text-[#F5F1E7]">
                    {formatMemory(
                      health.memory.heapUsed
                    )}

                    {" / "}

                    {formatMemory(
                      health.memory.heapTotal
                    )}
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label="Allocated heap usage"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(
                    100,
                    health.memory
                      .heapUsagePercentage
                  )}
                  className="h-2 overflow-hidden rounded-full bg-[#161B15]"
                >
                  <div
                    className="h-full rounded-full bg-[#C3B091] transition-all"
                    style={{
                      width:
                        Math.min(
                          100,
                          health.memory
                            .heapUsagePercentage
                        ) + "%",
                    }}
                  />
                </div>

                <p className="mb-3 mt-2 text-xs text-[#9CA394]">
                  {
                    health.memory
                      .heapUsagePercentage
                  }
                  % of allocated heap
                </p>

                <InformationRow
                  label="Process RSS"
                  value={formatMemory(
                    health.memory.rss
                  )}
                />

                <InformationRow
                  label="Heap Limit"
                  value={formatMemory(
                    health.memory.heapLimit
                  )}
                />

                <InformationRow
                  label="External Memory"
                  value={formatMemory(
                    health.memory.external
                  )}
                />

                <p className="mt-4 text-xs leading-relaxed text-[#9CA394]">
                  Memory metrics represent the
                  current Node.js process, not
                  the entire hosting server.
                </p>
              </div>
            </section>

            <section className="rounded-xl border border-[#35402D] bg-[#20271E]">
              <div className="flex items-center gap-2.5 border-b border-[#35402D] p-5">
                <Info
                  size={19}
                  className="text-[#C3B091]"
                />

                <h2 className="font-semibold text-[#F5F1E7]">
                  System Information
                </h2>
              </div>

              <div className="px-5 py-2">
                <InformationRow
                  label="Application"
                  value={
                    health.system.application
                  }
                />

                <InformationRow
                  label="Version"
                  value={
                    health.system.version
                  }
                />

                <InformationRow
                  label="Environment"
                  value={
                    health.system.environment
                  }
                />

                <InformationRow
                  label="Node.js"
                  value={
                    health.system.nodeVersion
                  }
                />

                <InformationRow
                  label="Platform"
                  value={
                    health.system.platform
                  }
                />

                <InformationRow
                  label="Architecture"
                  value={
                    health.system.architecture
                  }
                />
              </div>
            </section>
          </div>

          {/* ==============================
              MITHRA AI DIAGNOSTICS
          ============================== */}

          <section className="rounded-xl border border-[#35402D] bg-[#20271E]">
            <div className="flex items-center justify-between gap-3 border-b border-[#35402D] p-5">
              <div className="flex items-center gap-2.5">
                <Sparkles
                  size={19}
                  className="text-[#C3B091]"
                />

                <h2 className="font-semibold text-[#F5F1E7]">
                  Mithra AI Diagnostics
                </h2>
              </div>

              <StatusIndicator
                status={health.mithra.status}
              />
            </div>

            <div className="p-5">
              <InformationRow
                label="Provider"
                value="Google Gemini"
              />

              <InformationRow
                label="Configured Model"
                value={
                  health.mithra.model ||
                  "Not available"
                }
              />

              <InformationRow
                label="AI Service"
                value={
                  health.mithra.enabled ===
                  null
                    ? "Unknown"
                    : health.mithra.enabled
                      ? "Enabled"
                      : "Disabled"
                }
              />

              <InformationRow
                label="API Key"
                value={
                  health.mithra
                    .apiKeyConfigured
                    ? "Configured"
                    : "Not configured"
                }
              />

              <InformationRow
                label="Provider Connectivity"
                value="Not tested"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-md text-xs leading-relaxed text-[#9CA394]">
                  Configuration checks do not
                  verify provider availability.
                  Use Mithra AI Settings to
                  test the connection.
                </p>

                <Link
                  to="/settings/mithra"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#35402D] px-4 py-2.5 text-sm text-[#C3B091] transition hover:border-[#C3B091]"
                >
                  <Wifi size={16} />

                  Connection Settings
                </Link>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ==================================
          AUTO REFRESH FOOTER
      ================================== */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#35402D] bg-[#20271E] px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-[#9CA394]">
          <Clock3 size={15} />

          Last checked: {lastChecked}
        </div>

        <div className="flex items-center gap-3">
          <span
            id="auto-refresh-label"
            className="text-xs text-[#9CA394]"
          >
            Auto Refresh · 30s
          </span>

          <button
            type="button"
            role="switch"
            aria-checked={autoRefresh}
            aria-labelledby="auto-refresh-label"
            onClick={() =>
              setAutoRefresh(
                (previous) => !previous
              )
            }
            className={
              "relative h-6 w-11 rounded-full transition-colors " +
              (autoRefresh
                ? "bg-[#829B72]"
                : "bg-[#35402D]")
            }
          >
            <span
              className={
                "absolute left-1 top-1 h-4 w-4 rounded-full bg-[#F5F1E7] transition-transform " +
                (autoRefresh
                  ? "translate-x-5"
                  : "translate-x-0")
              }
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
}