
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  isImportableRow,
} from "../types/bulkImport";

import type {
  ImportMode,
  ImportPreviewStatus,
} from "../types/bulkImport";

import {
  createPreviewRow,
  createReadyRow,
  createConflictRow,
} from "./fixtures/bulkImportFixtures";

// ========================================
// IMPORT ELIGIBILITY
// ========================================

describe("Import row eligibility", () => {
  it("allows ready lessons in skip mode", () => {
    expect(
      isImportableRow(
        createReadyRow(),
        "skip"
      )
    ).toBe(true);
  });

  it("allows ready lessons in replace mode", () => {
    expect(
      isImportableRow(
        createReadyRow(),
        "replace"
      )
    ).toBe(true);
  });

  it("blocks conflicts in skip mode", () => {
    expect(
      isImportableRow(
        createConflictRow(),
        "skip"
      )
    ).toBe(false);
  });

  it("makes conflicts eligible in replace mode", () => {
    expect(
      isImportableRow(
        createConflictRow(),
        "replace"
      )
    ).toBe(true);
  });

  const blockedStatuses:
    ImportPreviewStatus[] = [
      "invalid",
      "duplicate",
      "protected",
    ];

  const modes: ImportMode[] = [
    "skip",
    "replace",
  ];

  for (const status of blockedStatuses) {
    for (const mode of modes) {
      it(
        `blocks ${status} lessons in ${mode} mode`,
        () => {
          const row = createPreviewRow({
            status,
          });

          expect(
            isImportableRow(row, mode)
          ).toBe(false);
        }
      );
    }
  }

  it("blocks rows without topic ID", () => {
    const row = createPreviewRow({
      topicId: undefined,
    });

    expect(
      isImportableRow(row, "skip")
    ).toBe(false);
  });

  it("blocks rows without version timestamp", () => {
    const row = createPreviewRow({
      updatedAt: undefined,
    });

    expect(
      isImportableRow(row, "replace")
    ).toBe(false);
  });
});
