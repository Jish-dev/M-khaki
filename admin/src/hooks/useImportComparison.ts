
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getImportComparison,
} from "../services/importComparisonService";

import {
  getApiError,
} from "../services/api";

import type {
  ImportDocument,
  ImportPreviewRow,
} from "../types/bulkImport";

import type {
  LessonComparison,
  ComparisonTab,
  ComparisonApproval,
} from "../types/importComparison";

interface Options {
  document: ImportDocument;
  row: ImportPreviewRow;
}

export default function useImportComparison({
  document,
  row,
}: Options) {
  const [comparison, setComparison] =
    useState<LessonComparison | null>(
      null
    );

  const [tab, setTab] =
    useState<ComparisonTab>("lesson");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [reviewed, setReviewed] =
    useState(false);

  const [showChangesOnly, setShowChangesOnly] =
    useState(false);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const requestIdRef = useRef(0);

  // ======================================
  // LOAD COMPARISON
  // ======================================

  useEffect(() => {
    const controller =
      new AbortController();

    const requestId =
      ++requestIdRef.current;

    setLoading(true);
    setError("");
    setComparison(null);
    setReviewed(false);
    setTab("lesson");

    async function loadComparison() {
      try {
        const data =
          await getImportComparison(
            document,
            row,
            controller.signal
          );

        if (
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        setComparison(data);
      } catch (error) {
        if (
          controller.signal.aborted ||
          requestId !== requestIdRef.current
        ) {
          return;
        }

        const fallback =
          error instanceof Error
            ? error.message
            : "Unable to compare lessons.";

        setError(
          getApiError(
            error,
            fallback
          )
        );
      } finally {
        if (
          !controller.signal.aborted &&
          requestId === requestIdRef.current
        ) {
          setLoading(false);
        }
      }
    }

    void loadComparison();

    return () => {
      controller.abort();
    };
  }, [document, row, refreshKey]);

  // ======================================
  // ACTIVE SECTION
  // ======================================

  const activeSection =
    comparison?.sections[tab] ?? null;

  const existingSegments =
    activeSection?.existing.filter(
      (segment) =>
        !showChangesOnly ||
        segment.type !== "unchanged"
    ) ?? [];

  const incomingSegments =
    activeSection?.incoming.filter(
      (segment) =>
        !showChangesOnly ||
        segment.type !== "unchanged"
    ) ?? [];

  // ======================================
  // APPROVAL STATE
  // ======================================

  const canApprove =
    Boolean(
      comparison &&
      comparison.existing.topicId ===
        row.topicId &&
      comparison.existing.updatedAt &&
      row.updatedAt &&
      Date.parse(
        comparison.existing.updatedAt
      ) === Date.parse(row.updatedAt)
    ) &&
    reviewed &&
    !loading &&
    !error;

  function createApproval():
    ComparisonApproval | null {
    if (
      !canApprove ||
      !comparison ||
      !row.updatedAt
    ) {
      return null;
    }

    return {
      row: row.row,

      topicId:
        comparison.existing.topicId,

      expectedUpdatedAt:
        row.updatedAt,

      approvedAt:
        new Date().toISOString(),
    };
  }

  // ======================================
  // REFRESH
  // ======================================

  function refresh() {
    setReviewed(false);
    setComparison(null);
    setLoading(true);

    setRefreshKey(
      (current) => current + 1
    );
  }

  return {
    comparison,
    activeSection,

    tab,
    setTab,

    loading,
    error,

    reviewed,
    setReviewed,

    showChangesOnly,
    setShowChangesOnly,

    existingSegments,
    incomingSegments,

    canApprove,
    createApproval,
    refresh,
  };
}
