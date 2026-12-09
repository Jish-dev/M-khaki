
import {
  useState,
} from "react";

import type {
  ImportDocument,
  ImportPreviewData,
  ImportPreviewRow,
  ImportMode,
} from "../types/bulkImport";

import type {
  ComparisonApproval,
} from "../types/importComparison";

import {
  isValidApproval,
  isRowApproved,
  getApprovalSummary,
  assertConflictApprovals,
} from "../utils/importApproval";

interface Options {
  document: ImportDocument | null;
  preview: ImportPreviewData | null;
  mode: ImportMode;
  selectedRows: number[];
  busy: boolean;
  executionUncertain: boolean;
}

interface ApprovalSession {
  token: symbol;
  document: ImportDocument | null;
  preview: ImportPreviewData | null;
  mode: ImportMode;
  approvals: ComparisonApproval[];
}

function createSession(
  document: ImportDocument | null,
  preview: ImportPreviewData | null,
  mode: ImportMode
): ApprovalSession {
  return {
    token: Symbol("import-review"),
    document,
    preview,
    mode,
    approvals: [],
  };
}

export default function useImportApprovals({
  document,
  preview,
  mode,
  selectedRows,
  busy,
  executionUncertain,
}: Options) {
  const [session, setSession] =
    useState<ApprovalSession>(() =>
      createSession(
        document,
        preview,
        mode
      )
    );

  // ======================================
  // SESSION INVALIDATION
  // ======================================

  const sessionMatches =
    session.document === document &&
    session.preview === preview &&
    session.mode === mode;

  if (!sessionMatches) {
    setSession(
      createSession(
        document,
        preview,
        mode
      )
    );
  }

  const approvals =
    sessionMatches &&
    !executionUncertain
      ? session.approvals
      : [];

  const rows = preview?.rows ?? [];

  // ======================================
  // APPROVAL SUMMARY
  // ======================================

  const summary =
    getApprovalSummary(
      rows,
      selectedRows,
      mode,
      approvals
    );

  // ======================================
  // APPROVE REPLACEMENT
  // ======================================

  function approveReplacement(
    approval: ComparisonApproval,
    reviewToken: symbol
  ): boolean {
    if (
      busy ||
      executionUncertain ||
      !sessionMatches ||
      !document ||
      !preview ||
      mode !== "replace" ||
      reviewToken !== session.token
    ) {
      return false;
    }

    const row = preview.rows.find(
      (item) =>
        item.row === approval.row
    );

    if (
      !row ||
      !isValidApproval(row, approval)
    ) {
      return false;
    }

    setSession((current) => {
      if (
        current.token !== reviewToken
      ) {
        return current;
      }

      return {
        ...current,

        approvals: [
          ...current.approvals.filter(
            (item) =>
              item.row !== approval.row
          ),

          approval,
        ],
      };
    });

    return true;
  }

  // ======================================
  // REVOKE APPROVAL
  // ======================================

  function revokeApproval(
    rowNumber: number
  ) {
    if (busy) return;

    setSession((current) => ({
      ...current,

      approvals:
        current.approvals.filter(
          (item) =>
            item.row !== rowNumber
        ),
    }));
  }

  // ======================================
  // RESET APPROVALS
  // ======================================

  function clearApprovals() {
    setSession(
      createSession(
        document,
        preview,
        mode
      )
    );
  }

  // ======================================
  // VALIDATE INDIVIDUAL ROW
  // ======================================

  function isApproved(
    row: ImportPreviewRow
  ) {
    return isRowApproved(
      row,
      approvals
    );
  }

  // ======================================
  // EXECUTION GUARD
  // ======================================

  function assertCanExecute() {
    if (
      !document ||
      !preview ||
      !sessionMatches ||
      executionUncertain ||
      busy
    ) {
      throw new Error(
        "The import session is unavailable. Revalidate the file before importing."
      );
    }

    assertConflictApprovals(
      preview.rows,
      selectedRows,
      mode,
      approvals
    );
  }

  return {
    approvals,
    summary,

    reviewToken: session.token,

    allApproved:
      summary.allApproved,

    approveReplacement,
    revokeApproval,
    clearApprovals,
    isApproved,
    assertCanExecute,
  };
}
