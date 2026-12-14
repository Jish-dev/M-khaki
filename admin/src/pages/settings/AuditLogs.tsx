import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  ClipboardList,
  Activity,
  CalendarDays,
  CheckCircle2,
  ShieldAlert,
  RefreshCw,
  Download,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  ShieldCheck,
  AlertCircle,
  X,
  Eye,
  Clock3,
} from "lucide-react";

import { motion } from "motion/react";

import {
  LearningSection,
} from "../../components/settings/LearningFormControls";

import SettingsConfirmationDialog
  from "../../components/settings/SettingsConfirmationDialog";

import {
  getAuditOverview,
  getAuditLogs,
  downloadAuditLogs,
  getAuditExportError,
} from "../../services/auditLogService";

import {
  getApiError,
} from "../../services/api";

import type {
  AuditLog,
  AuditOverview,
  AuditFilters,
  AuditCategory,
  AuditStatus,
  AuditPagination,
} from "../../types/auditLog";

// ========================================
// DEFAULT FILTERS
// ========================================

const DEFAULT_FILTERS: AuditFilters = {
  search: "",
  category: "",
  status: "",
  from: "",
  to: "",
  page: 1,
  limit: 20,
};

const CATEGORIES: {
  value: AuditCategory;
  label: string;
}[] = [
  {
    value: "authentication",
    label: "Authentication",
  },
  {
    value: "account",
    label: "Admin Account",
  },
  {
    value: "content",
    label: "Content Management",
  },
  {
    value: "source",
    label: "Source Library",
  },
  {
    value: "import",
    label: "Bulk Import",
  },
  {
    value: "ai",
    label: "Mithra AI",
  },
  {
    value: "settings",
    label: "System Settings",
  },
  {
    value: "data",
    label: "Data Management",
  },
  {
    value: "student",
    label: "Student Management",
  },
  {
    value: "audit",
    label: "Audit Logs",
  },
];

const INPUT_CLASS =
  "w-full rounded-lg border border-[#35402D] bg-[#161B15] px-3 py-2.5 text-sm text-[#F5F1E7] outline-none focus:border-[#C3B091]/60";

const BUTTON_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-4 py-2.5 text-xs font-medium text-[#C3B091] disabled:opacity-40";

// ========================================
// FORMATTERS
// ========================================

function formatDate(value: string) {
  return new Date(value)
    .toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
}

function categoryLabel(
  category: AuditCategory
) {
  return CATEGORIES.find(
    (item) => item.value === category
  )?.label ?? category;
}

// ========================================
// MAIN PAGE
// ========================================

export default function AuditLogs() {
  const [overview, setOverview] =
    useState<AuditOverview | null>(null);

  const [logs, setLogs] =
    useState<AuditLog[]>([]);

  const [pagination, setPagination] =
    useState<AuditPagination>({
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 1,
    });

  const [draft, setDraft] =
    useState<AuditFilters>({
      ...DEFAULT_FILTERS,
    });

  const [filters, setFilters] =
    useState<AuditFilters>({
      ...DEFAULT_FILTERS,
    });

  const [loading, setLoading] =
    useState(true);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [exporting, setExporting] =
    useState(false);

  const [confirmExport, setConfirmExport] =
    useState(false);

  const [selected, setSelected] =
    useState<AuditLog | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const exportLock = useRef(false);

  // ========================================
  // LOAD OVERVIEW
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    getAuditOverview(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setOverview(result);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              err,
              "Unable to load audit overview."
            )
          );
        }
      });

    return () => controller.abort();
  }, [refreshKey]);

  // ========================================
  // LOAD LOGS
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    setLoading(true);
    setError("");

    getAuditLogs(
      filters,
      controller.signal
    )
      .then((result) => {
        if (!controller.signal.aborted) {
          setLogs(result.logs);

          setPagination(
            result.pagination
          );
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setLogs([]);

          setPagination({
            page: filters.page,
            limit: filters.limit,
            total: 0,
            totalPages: 1,
          });

          setError(
            getApiError(
              err,
              "Unable to load activity logs."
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
  }, [filters, refreshKey]);

  // ========================================
  // FILTERS
  // ========================================

  function applyFilters() {
    if (
      draft.from &&
      draft.to &&
      draft.from > draft.to
    ) {
      setError(
        "Start date must be before end date."
      );

      return;
    }

    setFilters({
      ...draft,
      page: 1,
    });

    setSuccess("");
  }

  function resetFilters() {
    setDraft({
      ...DEFAULT_FILTERS,
    });

    setFilters({
      ...DEFAULT_FILTERS,
    });

    setSuccess("");
  }

  function changePage(page: number) {
    if (
      loading ||
      page < 1 ||
      page > pagination.totalPages ||
      page > 1000
    ) {
      return;
    }

    setFilters((previous) => ({
      ...previous,
      page,
    }));
  }

  // ========================================
  // EXPORT
  // ========================================

  async function handleExport() {
    if (
      exporting ||
      exportLock.current
    ) {
      return;
    }

    exportLock.current = true;

    setConfirmExport(false);
    setExporting(true);
    setError("");
    setSuccess("");

    try {
      await downloadAuditLogs(filters);

      setSuccess(
        "Audit log download requested."
      );
    } catch (err) {
      setError(
        await getAuditExportError(err)
      );
    } finally {
      setExporting(false);

      exportLock.current = false;
    }
  }

  // ========================================
  // OVERVIEW CARDS
  // ========================================

  const cards = [
    {
      label: "Total Activities",
      value: overview?.total,
      icon: Activity,
      color: "#C3B091",
    },
    {
      label: "Today's Events (UTC)",
      value: overview?.today,
      icon: CalendarDays,
      color: "#C3B091",
    },
    {
      label: "Successful",
      value: overview?.successful,
      icon: CheckCircle2,
      color: "#829B72",
    },
    {
      label: "Failed Events",
      value: overview?.failed,
      icon: ShieldAlert,
      color: "#F87171",
    },
  ];

  // ========================================
  // PAGE
  // ========================================

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 5,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      className="space-y-5 pb-5"
    >
      {/* HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
            <ClipboardList
              size={24}
              className="text-[#C3B091]"
            />
          </div>

          <div>
            <h1
              className="text-2xl font-bold uppercase tracking-wide text-[#F5F1E7]"
              style={{
                fontFamily:
                  "'Barlow Condensed', sans-serif",
              }}
            >
              Activity & Audit Logs
            </h1>

            <p className="mt-1 text-xs text-[#9CA394]">
              Monitor administrative actions
              and security events.
            </p>
          </div>
        </div>

        <button
          type="button"
          className={BUTTON_CLASS}
          disabled={loading || exporting}
          onClick={() => {
            setRefreshKey(
              (previous) => previous + 1
            );
          }}
        >
          <RefreshCw
            size={15}
            className={
              loading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* MESSAGES */}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <p className="flex-1">
            {error}
          </p>

          <button
            type="button"
            aria-label="Dismiss error"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-[#829B72]/30 bg-[#35402D]/30 p-4 text-sm text-[#C3B091]"
        >
          <CheckCircle2 size={18} />

          {success}
        </div>
      )}

      {/* OVERVIEW */}

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-[#35402D] bg-[#20271E] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#9CA394]">
                  {item.label}
                </p>

                <Icon
                  size={17}
                  style={{
                    color: item.color,
                  }}
                />
              </div>

              <h3 className="mt-3 text-2xl font-semibold tabular-nums text-[#F5F1E7]">
                {item.value === undefined
                  ? "—"
                  : item.value.toLocaleString(
                      "en-IN"
                    )}
              </h3>
            </div>
          );
        })}
      </div>

      {/* FILTERS */}

      <LearningSection
        title="Activity Filters"
        description="Search and filter recorded platform events."
        icon={Filter}
      >
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            applyFilters();
          }}
        >
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-3 text-[#9CA394]"
            />

            <input
              aria-label="Search activities"
              value={draft.search}
              maxLength={100}
              placeholder="Search activities..."
              className={
                INPUT_CLASS + " pl-10"
              }
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  search: event.target.value,
                }))
              }
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label className="space-y-2">
              <span className="text-xs text-[#9CA394]">
                Category
              </span>

              <select
                className={INPUT_CLASS}
                value={draft.category}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,

                    category:
                      event.target.value as
                        | AuditCategory
                        | "",
                  }))
                }
              >
                <option value="">
                  All Categories
                </option>

                {CATEGORIES.map((item) => (
                  <option
                    key={item.value}
                    value={item.value}
                  >
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs text-[#9CA394]">
                Status
              </span>

              <select
                className={INPUT_CLASS}
                value={draft.status}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,

                    status:
                      event.target.value as
                        | AuditStatus
                        | "",
                  }))
                }
              >
                <option value="">
                  All Statuses
                </option>

                <option value="success">
                  Success
                </option>

                <option value="failed">
                  Failed
                </option>
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs text-[#9CA394]">
                From Date (UTC)
              </span>

              <input
                type="date"
                className={INPUT_CLASS}
                value={draft.from}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    from: event.target.value,
                  }))
                }
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs text-[#9CA394]">
                To Date (UTC)
              </span>

              <input
                type="date"
                className={INPUT_CLASS}
                value={draft.to}
                onChange={(event) =>
                  setDraft((previous) => ({
                    ...previous,
                    to: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={BUTTON_CLASS}
              disabled={loading}
              onClick={resetFilters}
            >
              Reset
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#C3B091] px-5 py-2.5 text-xs font-semibold text-[#161B15] disabled:opacity-50"
            >
              Apply Filters
            </button>
          </div>
        </form>
      </LearningSection>

      {/* ACTIVITY HISTORY */}

      <LearningSection
        title="Activity History"
        description="Chronological record of monitored API operations."
        icon={ClipboardList}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#9CA394]">
            {pagination.total.toLocaleString(
              "en-IN"
            )}{" "}
            matching activities
          </p>

          <button
            type="button"
            disabled={
              loading ||
              exporting ||
              pagination.total === 0
            }
            className={BUTTON_CLASS}
            onClick={() =>
              setConfirmExport(true)
            }
          >
            {exporting ? (
              <LoaderCircle
                size={15}
                className="animate-spin"
              />
            ) : (
              <Download size={15} />
            )}

            {exporting
              ? "Exporting..."
              : "Export Logs"}
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <LoaderCircle
              size={28}
              className="animate-spin text-[#C3B091]"
            />
          </div>
        ) : logs.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardList
              size={36}
              className="mx-auto text-[#9CA394]"
            />

            <h3 className="mt-3 text-sm font-semibold text-[#F5F1E7]">
              No Activities Found
            </h3>

            <p className="mt-2 text-xs text-[#9CA394]">
              Recorded activities will appear
              here when available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead>
                <tr className="border-b border-[#35402D] text-xs text-[#9CA394]">
                  {[
                    "Activity",
                    "Category",
                    "Actor",
                    "Status",
                    "Date & Time",
                    "Details",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-3 py-3 font-medium"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr
                    key={log._id}
                    className="border-b border-[#35402D]/50 last:border-0 hover:bg-[#35402D]/20"
                  >
                    <td className="px-3 py-4">
                      <p className="text-sm font-medium text-[#F5F1E7]">
                        {log.description}
                      </p>

                      <p className="mt-1 text-[10px] text-[#9CA394]">
                        {log.action}
                      </p>
                    </td>

                    <td className="px-3 py-4 text-xs text-[#9CA394]">
                      {categoryLabel(
                        log.category
                      )}
                    </td>

                    <td className="px-3 py-4 text-xs capitalize text-[#9CA394]">
                      {log.actorRole}
                    </td>

                    <td className="px-3 py-4">
                      <span
                        className={
                          log.status ===
                          "success"
                            ? "rounded-md bg-[#829B72]/10 px-2 py-1 text-xs text-[#A4BD94]"
                            : "rounded-md bg-red-500/10 px-2 py-1 text-xs text-red-400"
                        }
                      >
                        {log.status ===
                        "success"
                          ? "Success"
                          : "Failed"}
                      </span>
                    </td>

                    <td className="px-3 py-4 text-xs text-[#9CA394]">
                      {formatDate(
                        log.createdAt
                      )}
                    </td>

                    <td className="px-3 py-4">
                      <button
                        type="button"
                        aria-label={
                          "View " +
                          log.description
                        }
                        className="rounded-lg border border-[#35402D] p-2 text-[#C3B091] hover:bg-[#35402D]"
                        onClick={() =>
                          setSelected(log)
                        }
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#35402D] pt-4">
          <p className="text-xs text-[#9CA394]">
            Page {pagination.page} of{" "}
            {pagination.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous page"
              className={BUTTON_CLASS}
              disabled={
                loading ||
                filters.page <= 1
              }
              onClick={() =>
                changePage(
                  filters.page - 1
                )
              }
            >
              <ChevronLeft size={16} />
            </button>

            <span className="rounded-lg bg-[#35402D] px-4 py-2 text-sm text-[#F5F1E7]">
              {filters.page}
            </span>

            <button
              type="button"
              aria-label="Next page"
              className={BUTTON_CLASS}
              disabled={
                loading ||
                filters.page >=
                  pagination.totalPages ||
                filters.page >= 1000
              }
              onClick={() =>
                changePage(
                  filters.page + 1
                )
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </LearningSection>

      {/* AUDIT PROTECTION */}

      <LearningSection
        title="Audit Log Protection"
        description="Security and privacy controls for activity records."
        icon={ShieldCheck}
      >
        <div className="space-y-3">
          {[
            {
              title: "Read-only Records",
              description:
                "Audit records cannot be edited or deleted through the admin interface.",
            },
            {
              title: "Sensitive Data Exclusion",
              description:
                "Passwords, tokens, API keys and raw request bodies are not recorded.",
            },
            {
              title: "Automatic Activity Logging",
              description:
                "Monitored API operations generate audit records automatically.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-lg border border-[#35402D] bg-[#161B15] p-4"
            >
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-[#829B72]"
              />

              <div>
                <p className="text-sm font-medium text-[#F5F1E7]">
                  {item.title}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </LearningSection>

      {overview && (
        <div className="flex items-center gap-2 text-xs text-[#9CA394]">
          <Clock3 size={14} />

          Last checked:{" "}
          {formatDate(
            overview.checkedAt
          )}
        </div>
      )}

      {/* EXPORT CONFIRMATION */}

      <SettingsConfirmationDialog
        open={confirmExport}
        title="Export Audit Logs?"
        description="Download up to 5,000 records matching the applied filters. Keep exported audit records secure."
        confirmLabel="Download JSON"
        confirmDisabled={exporting}
        onConfirm={() =>
          void handleExport()
        }
        onCancel={() =>
          setConfirmExport(false)
        }
      />

      {/* ACTIVITY DETAILS */}

      <SettingsConfirmationDialog
        open={selected !== null}
        title="Activity Details"
        description={
          selected
            ? [
                selected.description,

                "Category: " +
                  categoryLabel(
                    selected.category
                  ),

                "Actor: " +
                  selected.actorRole,

                "Actor ID: " +
                  (selected.actorId ??
                    "Unavailable"),

                "Resource: " +
                  selected.resourceType,

                "Resource ID: " +
                  (selected.resourceId ??
                    "Unavailable"),

                "HTTP: " +
                  selected.method +
                  " " +
                  selected.statusCode,

                "Duration: " +
                  selected.durationMs +
                  " ms",

                "Recorded: " +
                  formatDate(
                    selected.createdAt
                  ),
              ].join(" | ")
            : ""
        }
        confirmLabel="Close"
        cancelLabel="Dismiss"
        onConfirm={() =>
          setSelected(null)
        }
        onCancel={() =>
          setSelected(null)
        }
      />
    </motion.div>
  );
}