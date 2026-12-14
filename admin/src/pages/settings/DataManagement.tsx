import {
  useEffect,
  useState,
  useRef,
} from "react";

import {
  Database,
  HardDrive,
  Activity,
  Layers,
  FileJson,
  Settings2,
  Download,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Archive,
  ExternalLink,
  LockKeyhole,
  FileStack,
  Info,
} from "lucide-react";

import { motion } from "motion/react";

import {
  LearningSection,
} from "../../components/settings/LearningFormControls";

import SettingsConfirmationDialog
  from "../../components/settings/SettingsConfirmationDialog";

import {
  getDataManagement,
  downloadDataExport,
  getDataExportError,
} from "../../services/dataManagementService";

import { getApiError } from "../../services/api";

import type {
  DataManagementResponse,
  DataExportType,
} from "../../types/dataManagement";

// ========================================
// FORMAT STORAGE SIZE
// ========================================

function formatBytes(
  bytes: number | null
): string {
  if (bytes === null) {
    return "Unavailable";
  }

  if (bytes === 0) {
    return "0 B";
  }

  const units = [
    "B",
    "KB",
    "MB",
    "GB",
    "TB",
  ];

  const index = Math.min(
    units.length - 1,
    Math.max(
      0,
      Math.floor(
        Math.log(bytes) / Math.log(1024)
      )
    )
  );

  const value =
    bytes / Math.pow(1024, index);

  return (
    value.toFixed(index === 0 ? 0 : 2) +
    " " +
    units[index]
  );
}

function formatCount(
  count: number | null
): string {
  return count === null
    ? "Unavailable"
    : count.toLocaleString("en-IN");
}

// ========================================
// MAIN PAGE
// ========================================

export default function DataManagement() {
  const [data, setData] =
    useState<DataManagementResponse | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [exporting, setExporting] =
    useState<DataExportType | null>(null);

  const [confirmation, setConfirmation] =
    useState<DataExportType | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  const requestLock = useRef(false);

  const busy =
    loading ||
    refreshing ||
    exporting !== null;

  // ========================================
  // INITIAL LOAD
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    getDataManagement(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setData(result);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(
            getApiError(
              err,
              "Unable to load database information."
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

  // ========================================
  // REFRESH
  // ========================================

  async function refresh() {
    if (busy || requestLock.current) {
      return;
    }

    requestLock.current = true;

    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      const result =
        await getDataManagement();

      setData(result);
    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to refresh database information."
        )
      );
    } finally {
      setRefreshing(false);
      requestLock.current = false;
    }
  }

  // ========================================
  // EXPORT DATA
  // ========================================

  async function handleExport(
    type: DataExportType
  ) {
    if (busy || requestLock.current) {
      return;
    }

    requestLock.current = true;

    setExporting(type);
    setConfirmation(null);
    setError("");
    setSuccess("");

    try {
      const filename =
        await downloadDataExport(type);

      setSuccess(
        "Download requested: " + filename
      );
    } catch (err) {
      const message =
        await getDataExportError(err);

      setError(message);
    } finally {
      setExporting(null);
      requestLock.current = false;
    }
  }

  // ========================================
  // LOADING STATE
  // ========================================

  if (loading && !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle
          size={30}
          className="animate-spin text-[#C3B091]"
        />
      </div>
    );
  }

  // ========================================
  // ERROR STATE
  // ========================================

  if (!data) {
    return (
      <div className="rounded-xl border border-[#35402D] bg-[#20271E] p-8 text-center">
        <AlertCircle
          size={32}
          className="mx-auto text-red-400"
        />

        <h3 className="mt-3 font-semibold text-[#F5F1E7]">
          Database Information Unavailable
        </h3>

        <p className="mt-2 text-sm text-[#9CA394]">
          {error || "Unable to load database information."}
        </p>

        <button
          type="button"
          disabled={busy}
          onClick={() => void refresh()}
          className="mt-5 rounded-lg bg-[#C3B091] px-5 py-2.5 text-sm font-semibold text-[#161B15] disabled:opacity-50"
        >
          {refreshing ? "Loading..." : "Try Again"}
        </button>
      </div>
    );
  }

  const { overview, collections } = data;

  // ========================================
  // OVERVIEW CARDS
  // ========================================

  const overviewCards = [
    {
      label: "Database",
      value: overview.databaseName,
      icon: Database,
    },
    {
      label: "Connection",
      value: "Connected",
      icon: Activity,
    },
    {
      label: "Storage Used",
      value: formatBytes(overview.storageSize),
      icon: HardDrive,
    },
    {
      label: "Total Documents",
      value: formatCount(overview.totalDocuments),
      icon: FileStack,
    },
  ];

  const exportCards = [
    {
      type: "content" as const,
      title: "Content Export",
      description:
        "Export the Knowledge Base, lessons and source library.",
      icon: FileJson,
      button: "Export Content",
      includes: [
        "Subjects",
        "Topics and lesson content",
        "Short notes and key points",
        "Source library and excerpts",
      ],
    },
    {
      type: "configuration" as const,
      title: "Configuration Export",
      description:
        "Export platform settings without authentication secrets.",
      icon: Settings2,
      button: "Export Settings",
      includes: [
        "Platform configuration",
        "Mission and learning settings",
        "Mithra AI configuration",
        "Security policies",
      ],
    },
  ];

  // ========================================
  // PAGE
  // ========================================

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5 pb-4"
    >
      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#35402D] bg-[#20271E]">
            <Database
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
              Data Management
            </h1>

            <p className="mt-1 text-xs text-[#9CA394]">
              Manage platform data, exports and backups.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void refresh()}
          className="inline-flex items-center gap-2 rounded-lg border border-[#35402D] bg-[#20271E] px-4 py-2.5 text-xs text-[#C3B091] disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={
              refreshing ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/5 p-4 text-sm text-red-300"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <div>
            <p>{error}</p>

            <p className="mt-1 text-xs">
              Displayed statistics may be from the last
              successful refresh.
            </p>
          </div>
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-[#829B72]/30 bg-[#35402D]/40 p-4 text-sm text-[#C3B091]"
        >
          <CheckCircle2
            size={18}
            className="shrink-0"
          />

          {success}
        </div>
      )}

      {/* DATABASE OVERVIEW */}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {overviewCards.map((item) => {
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
                  className="text-[#C3B091]"
                />
              </div>

              <h3 className="mt-3 break-words text-xl font-semibold text-[#F5F1E7]">
                {item.value}
              </h3>
            </div>
          );
        })}
      </div>

      {/* STORAGE INFORMATION */}

      <LearningSection
        title="Database Storage"
        description="Storage information reported by MongoDB."
        icon={HardDrive}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              label: "Logical Data Size",
              value: formatBytes(overview.dataSize),
            },
            {
              label: "Allocated Storage",
              value: formatBytes(overview.storageSize),
            },
            {
              label: "Index Size",
              value: formatBytes(overview.indexSize),
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#35402D] bg-[#161B15] p-4"
            >
              <p className="text-xs text-[#9CA394]">
                {item.label}
              </p>

              <p className="mt-2 text-lg font-semibold text-[#F5F1E7]">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 text-xs leading-relaxed text-[#9CA394]">
          <Info
            size={15}
            className="mt-0.5 shrink-0 text-[#C3B091]"
          />

          <p>
            Storage statistics depend on MongoDB permissions.
            Unavailable values are not estimated.
            Allocated storage does not include index size.
          </p>
        </div>
      </LearningSection>

      {/* COLLECTION STATISTICS */}

      <LearningSection
        title="Collection Statistics"
        description="Document counts and storage information for platform collections."
        icon={Layers}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b border-[#35402D] text-xs text-[#9CA394]">
                <th className="px-3 py-3 font-medium">
                  Collection
                </th>

                <th className="px-3 py-3 text-right font-medium">
                  Documents
                </th>

                <th className="px-3 py-3 text-right font-medium">
                  Data Size
                </th>

                <th className="px-3 py-3 text-right font-medium">
                  Storage
                </th>

                <th className="px-3 py-3 text-right font-medium">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {collections.map((collection) => (
                <tr
                  key={collection.name}
                  className="border-b border-[#35402D]/50 last:border-0 hover:bg-[#35402D]/20"
                >
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#35402D]/50">
                        <Database
                          size={15}
                          className="text-[#C3B091]"
                        />
                      </div>

                      <div>
                        <p className="text-sm font-medium text-[#F5F1E7]">
                          {collection.label}
                        </p>

                        <p className="mt-0.5 text-[10px] text-[#9CA394]">
                          {collection.name}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3.5 text-right text-sm tabular-nums text-[#F5F1E7]">
                    {formatCount(
                      collection.documentCount
                    )}
                  </td>

                  <td className="px-3 py-3.5 text-right text-xs text-[#9CA394]">
                    {formatBytes(
                      collection.dataSize
                    )}
                  </td>

                  <td className="px-3 py-3.5 text-right text-xs text-[#9CA394]">
                    {formatBytes(
                      collection.storageSize
                    )}
                  </td>

                  <td className="px-3 py-3.5 text-right">
                    <span
                      className={
                        collection.exists
                          ? "rounded-md bg-[#829B72]/10 px-2 py-1 text-[10px] text-[#A4BD94]"
                          : "rounded-md bg-[#161B15] px-2 py-1 text-[10px] text-[#9CA394]"
                      }
                    >
                      {collection.exists
                        ? "Available"
                        : "Not Created"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-[#9CA394]">
          Collection counts are estimates. A collection may
          not exist until its first document is created.
        </p>
      </LearningSection>

      {/* EXPORT SECTION */}

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-[#C3B091]">
          Data Export
        </h2>

        <div className="grid items-stretch gap-4 xl:grid-cols-2">
          {exportCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.type}
                className="flex flex-col rounded-xl border border-[#35402D] bg-[#20271E] p-5"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#35402D]/60">
                    <Icon
                      size={22}
                      className="text-[#C3B091]"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#F5F1E7]">
                      {item.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="my-5 space-y-3 rounded-lg border border-[#35402D] bg-[#161B15] p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#C3B091]">
                    Included Data
                  </p>

                  {item.includes.map((entry) => (
                    <div
                      key={entry}
                      className="flex items-center gap-2 text-xs text-[#9CA394]"
                    >
                      <CheckCircle2
                        size={14}
                        className="shrink-0 text-[#829B72]"
                      />

                      {entry}
                    </div>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between gap-3">
                  <span className="text-xs text-[#9CA394]">
                    JSON Format
                  </span>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      setConfirmation(item.type)
                    }
                    className="inline-flex items-center gap-2 rounded-lg bg-[#C3B091] px-4 py-2.5 text-xs font-semibold text-[#161B15] disabled:opacity-50"
                  >
                    {exporting === item.type ? (
                      <LoaderCircle
                        size={15}
                        className="animate-spin"
                      />
                    ) : (
                      <Download size={15} />
                    )}

                    {exporting === item.type
                      ? "Exporting..."
                      : item.button}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BACKUP MANAGEMENT */}

      <LearningSection
        title="Backup Management"
        description="Manage database backups through MongoDB Atlas."
        icon={Archive}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#35402D] bg-[#161B15] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#35402D]/60">
              <Database
                size={20}
                className="text-[#C3B091]"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-[#F5F1E7]">
                MongoDB Atlas
              </p>

              <p className="mt-1 text-xs text-[#9CA394]">
                External database backup management.
              </p>
            </div>
          </div>

          <a
            href="https://cloud.mongodb.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-[#35402D] px-4 py-2.5 text-xs font-medium text-[#C3B091] hover:bg-[#35402D]/40"
          >
            Open Atlas

            <ExternalLink size={14} />
          </a>
        </div>

        <div className="flex items-start gap-3 rounded-lg border border-[#C3B091]/15 bg-[#C3B091]/5 p-4">
          <Info
            size={18}
            className="mt-0.5 shrink-0 text-[#C3B091]"
          />

          <div>
            <p className="text-sm font-medium text-[#C3B091]">
              Export is not a full database backup
            </p>

            <p className="mt-1 text-xs leading-relaxed text-[#9CA394]">
              JSON exports contain selected platform data.
              Backup availability, scheduling and restoration
              depend on your MongoDB Atlas configuration
              and subscription.
            </p>
          </div>
        </div>
      </LearningSection>

      {/* DATA PROTECTION */}

      <LearningSection
        title="Data Protection"
        description="Restrictions applied to data management operations."
        icon={ShieldCheck}
      >
        {[
          {
            title: "Admin-only Access",
            description:
              "All data management endpoints require administrator authorization.",
          },
          {
            title: "Restricted Account Data",
            description:
              "User records, passwords and individual student progress are excluded from exports.",
          },
          {
            title: "Read-only Operations",
            description:
              "Database reset, collection deletion and automatic restoration are unavailable.",
          },
          {
            title: "Export Size Protection",
            description:
              "Exports are limited to 10,000 documents and 20 MB per request.",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-3 rounded-lg border border-[#35402D] bg-[#161B15] p-3"
          >
            <LockKeyhole
              size={17}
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
      </LearningSection>

      {/* LAST UPDATED */}

      <div className="flex items-center gap-2 text-xs text-[#9CA394]">
        <Activity
          size={14}
          className="text-[#829B72]"
        />

        Last checked:{" "}
        {new Date(
          overview.checkedAt
        ).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        })}
      </div>

      {/* EXPORT CONFIRMATION */}

      <SettingsConfirmationDialog
        open={confirmation !== null}
        title={
          confirmation === "content"
            ? "Export Platform Content?"
            : "Export Platform Configuration?"
        }
        description={
          confirmation === "content"
            ? "This export includes draft and published lessons, archived sources and source excerpts. Store the file securely."
            : "This export contains selected platform settings. It does not contain passwords or environment secrets and is not a full backup."
        }
        confirmLabel="Download JSON"
        confirmDisabled={busy}
        onConfirm={() => {
          if (confirmation) {
            void handleExport(confirmation);
          }
        }}
        onCancel={() => setConfirmation(null)}
      />
    </motion.div>
  );
}