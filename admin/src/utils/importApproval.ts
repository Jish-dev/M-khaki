
import type {
  ImportPreviewRow,
  ImportMode,
} from "../types/bulkImport";

import type {
  ComparisonApproval,
} from "../types/importComparison";

// ========================================
// VALIDATE APPROVAL
// ========================================

export function isValidApproval(
  row: ImportPreviewRow,
  approval: ComparisonApproval
): boolean {
  return (
    row.status === "conflict" &&
    Boolean(row.topicId) &&
    Boolean(row.updatedAt) &&
    approval.row === row.row &&
    approval.topicId === row.topicId &&
    approval.expectedUpdatedAt ===
      row.updatedAt &&
    Number.isFinite(
      Date.parse(approval.approvedAt)
    )
  );
}

// ========================================
// CHECK APPROVAL
// ========================================

export function isRowApproved(
  row: ImportPreviewRow,
  approvals: ComparisonApproval[]
): boolean {
  return approvals.some(
    (approval) =>
      isValidApproval(row, approval)
  );
}

// ========================================
// SELECTED CONFLICTS
// ========================================

export function getSelectedConflicts(
  rows: ImportPreviewRow[],
  selectedRows: number[],
  mode: ImportMode
): ImportPreviewRow[] {
  if (mode !== "replace") {
    return [];
  }

  const selected = new Set(selectedRows);

  return rows.filter(
    (row) =>
      row.status === "conflict" &&
      selected.has(row.row)
  );
}

// ========================================
// APPROVAL SUMMARY
// ========================================

export function getApprovalSummary(
  rows: ImportPreviewRow[],
  selectedRows: number[],
  mode: ImportMode,
  approvals: ComparisonApproval[]
) {
  const conflicts =
    getSelectedConflicts(
      rows,
      selectedRows,
      mode
    );

  const pendingRows =
    conflicts.filter(
      (row) =>
        !isRowApproved(row, approvals)
    );

  const total = conflicts.length;

  const pending = pendingRows.length;

  const approved = total - pending;

  return {
    total,
    approved,
    pending,
    pendingRows,

    percentage:
      total === 0
        ? 100
        : Math.round(
            (approved / total) * 100
          ),

    allApproved: pending === 0,
  };
}

// ========================================
// IMPORT EXECUTION GUARD
// ========================================

export function assertConflictApprovals(
  rows: ImportPreviewRow[],
  selectedRows: number[],
  mode: ImportMode,
  approvals: ComparisonApproval[]
): void {
  const summary =
    getApprovalSummary(
      rows,
      selectedRows,
      mode,
      approvals
    );

  if (!summary.allApproved) {
    throw new Error(
      `${summary.pending} selected draft replacement(s) require comparison approval before import.`
    );
  }
}
