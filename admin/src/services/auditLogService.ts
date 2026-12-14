import api from "./api";

import type {
  AuditOverview,
  AuditFilters,
  AuditLogsResponse,
} from "../types/auditLog";

const BASE_URL =
  "/admin/settings/audit";

// ========================================
// QUERY PARAMETERS
// ========================================

function getParams(
  filters: AuditFilters
) {
  return {
    page: filters.page,

    limit: filters.limit,

    search:
      filters.search.trim() ||
      undefined,

    category:
      filters.category ||
      undefined,

    status:
      filters.status ||
      undefined,

    from:
      filters.from ||
      undefined,

    to:
      filters.to ||
      undefined,
  };
}

// ========================================
// OVERVIEW
// ========================================

export async function getAuditOverview(
  signal?: AbortSignal
) {
  const response = await api.get<{
    success: boolean;
    data: AuditOverview;
  }>(
    BASE_URL + "/overview",
    { signal }
  );

  return response.data.data;
}

// ========================================
// ACTIVITY LOGS
// ========================================

export async function getAuditLogs(
  filters: AuditFilters,
  signal?: AbortSignal
) {
  const response = await api.get<{
    success: boolean;
    data: AuditLogsResponse;
  }>(
    BASE_URL + "/logs",
    {
      params: getParams(filters),
      signal,
    }
  );

  return response.data.data;
}

// ========================================
// EXPORT
// ========================================

export async function downloadAuditLogs(
  filters: AuditFilters
) {
  const response = await api.get<Blob>(
    BASE_URL + "/export",
    {
      params: getParams(filters),

      responseType: "blob",

      timeout: 60000,
    }
  );

  const url = URL.createObjectURL(
    response.data
  );

  const link =
    document.createElement("a");

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  try {
    link.href = url;

    link.download =
      "mission-khaki-audit-" +
      date +
      ".json";

    document.body.appendChild(link);

    link.click();
  } finally {
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
}

export async function getAuditExportError(
  error: unknown
) {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error
  ) {
    const response = error.response as {
      data?: unknown;
    };

    if (response?.data instanceof Blob) {
      try {
        const result = JSON.parse(
          await response.data.text()
        );

        if (
          typeof result.message ===
          "string"
        ) {
          return result.message;
        }
      } catch {
        // Use fallback message.
      }
    }
  }

  return "Unable to export audit logs.";
}