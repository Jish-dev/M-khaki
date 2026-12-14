import api from "./api";

import type {
  DatabaseOverview,
  CollectionStatistics,
  DataExportType,
  DataManagementResponse,
} from "../types/dataManagement";

const BASE_URL = "/admin/settings/data";

// ========================================
// DATABASE OVERVIEW
// ========================================

export async function getDatabaseOverview(
  signal?: AbortSignal
) {
  const response = await api.get<{
    success: boolean;
    data: DatabaseOverview;
  }>(
    BASE_URL + "/overview",
    { signal }
  );

  return response.data.data;
}

// ========================================
// COLLECTION STATISTICS
// ========================================

export async function getCollectionStatistics(
  signal?: AbortSignal
) {
  const response = await api.get<{
    success: boolean;
    data: CollectionStatistics[];
  }>(
    BASE_URL + "/collections",
    { signal }
  );

  return response.data.data;
}

// ========================================
// LOAD DATA MANAGEMENT
// ========================================

export async function getDataManagement(
  signal?: AbortSignal
): Promise<DataManagementResponse> {
  const [overview, collections] =
    await Promise.all([
      getDatabaseOverview(signal),
      getCollectionStatistics(signal),
    ]);

  return {
    overview,
    collections,
  };
}

// ========================================
// DOWNLOAD EXPORT
// ========================================

export async function downloadDataExport(
  type: DataExportType
) {
  const response = await api.get<Blob>(
    BASE_URL + "/export/" + type,
    {
      responseType: "blob",
      timeout: 120000,
    }
  );

  const blob = new Blob(
    [response.data],
    {
      type: "application/json;charset=utf-8",
    }
  );

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  const filename =
    "mission-khaki-" +
    type +
    "-" +
    date +
    ".json";

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  try {
    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return filename;
}

// ========================================
// EXPORT ERROR
// ========================================

export async function getDataExportError(
  error: unknown
): Promise<string> {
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
        const text = await response.data.text();
        const result = JSON.parse(text);

        if (typeof result.message === "string") {
          return result.message;
        }
      } catch {
        // Use fallback error.
      }
    }
  }

  return "Unable to export data. Please try again.";
}