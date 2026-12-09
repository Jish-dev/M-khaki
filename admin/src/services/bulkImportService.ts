
import api from "./api";

import {
  MAX_IMPORT_BYTES,
} from "../types/bulkImport";

import type {
  ImportDocument,
  ImportPreviewData,
  ImportExecutePayload,
  ImportResultData,
  ImportResponse,
} from "../types/bulkImport";

const BASE_URL = "/admin/import";

// ========================================
// REQUEST SIZE VALIDATION
// ========================================

function validateRequestSize(
  payload: unknown
) {
  const bytes = new TextEncoder().encode(
    JSON.stringify(payload)
  ).byteLength;

  if (bytes > MAX_IMPORT_BYTES) {
    throw new Error(
      "Import request exceeds 1 MB. Split the lessons into smaller files."
    );
  }
}

// ========================================
// FILE DOWNLOAD HELPER
// ========================================

function downloadBlob(
  blob: Blob,
  filename: string
) {
  const url = URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = url;
  anchor.download = filename;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

// ========================================
// DOWNLOAD TEMPLATE
// ========================================

export async function downloadImportTemplate() {
  const response = await api.get<Blob>(
    `${BASE_URL}/template`,
    {
      responseType: "blob",
    }
  );

  downloadBlob(
    response.data,
    "mission-khaki-import-template.json"
  );
}

// ========================================
// PREVIEW IMPORT
// ========================================

export async function previewBulkImport(
  document: ImportDocument,
  signal?: AbortSignal
): Promise<ImportPreviewData> {
  const payload = { document };

  validateRequestSize(payload);

  const response = await api.post<
    ImportResponse<ImportPreviewData>
  >(
    `${BASE_URL}/preview`,
    payload,
    {
      signal,
      timeout: 60000,
    }
  );

  if (!response.data.success) {
    throw new Error(response.data.message);
  }

  return response.data.data;
}

// ========================================
// EXECUTE IMPORT
// ========================================

export async function executeBulkImport(
  payload: ImportExecutePayload
): Promise<ImportResultData> {
  validateRequestSize(payload);

  const response = await api.post<
    ImportResponse<ImportResultData>
  >(
    `${BASE_URL}/execute`,
    payload,
    {
      timeout: 180000,
    }
  );

  if (!response.data.success) {
    throw new Error(response.data.message);
  }

  return response.data.data;
}

// ========================================
// DOWNLOAD RESULT REPORT
// ========================================

export function downloadImportReport(
  result: ImportResultData,
  filename: string
) {
  const report = {
    application: "Mission Khaki",
    reportType: "bulk-lesson-import",
    originalFile: filename,
    generatedAt: new Date().toISOString(),
    summary: result.summary,
    rows: result.rows,
  };

  const blob = new Blob(
    [JSON.stringify(report, null, 2)],
    {
      type: "application/json;charset=utf-8",
    }
  );

  downloadBlob(
    blob,
    `mission-khaki-import-report-${Date.now()}.json`
  );
}
