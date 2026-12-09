
import {
  describe,
  it,
  expect,
} from "vitest";

import {
  isValidApproval,
  isRowApproved,
  getSelectedConflicts,
  getApprovalSummary,
  assertConflictApprovals,
} from "../utils/importApproval";

import {
  createReadyRow,
  createConflictRow,
  createProtectedRow,
  createApproval,
  TOPIC_IDS,
  NEW_UPDATED_AT,
} from "./fixtures/bulkImportFixtures";

// ========================================
// INDIVIDUAL APPROVAL VALIDATION
// ========================================

describe("Individual approval validation", () => {
  it("accepts a valid conflict approval", () => {
    const row = createConflictRow();

    const approval = createApproval(row);

    expect(
      isValidApproval(row, approval)
    ).toBe(true);
  });

  it("rejects approval for a different row", () => {
    const row = createConflictRow();

    const approval = createApproval(row, {
      row: 99,
    });

    expect(
      isValidApproval(row, approval)
    ).toBe(false);
  });

  it("rejects approval for a different topic", () => {
    const row = createConflictRow();

    const approval = createApproval(row, {
      topicId: TOPIC_IDS.ready,
    });

    expect(
      isValidApproval(row, approval)
    ).toBe(false);
  });

  it("rejects a stale lesson version", () => {
    const row = createConflictRow();

    const approval = createApproval(row);

    const updatedRow = {
      ...row,

      updatedAt: NEW_UPDATED_AT,
    };

    expect(
      isValidApproval(updatedRow, approval)
    ).toBe(false);
  });

  it("rejects an invalid approval timestamp", () => {
    const row = createConflictRow();

    const approval = createApproval(row, {
      approvedAt: "invalid-date",
    });

    expect(
      isValidApproval(row, approval)
    ).toBe(false);
  });

  it("rejects approval when topic ID is missing", () => {
    const row = createConflictRow();

    const approval = createApproval(row);

    expect(
      isValidApproval(
        {
          ...row,
          topicId: undefined,
        },
        approval
      )
    ).toBe(false);
  });

  it("rejects approval when version is missing", () => {
    const row = createConflictRow();

    const approval = createApproval(row);

    expect(
      isValidApproval(
        {
          ...row,
          updatedAt: undefined,
        },
        approval
      )
    ).toBe(false);
  });

  it("rejects approval for a ready lesson", () => {
    const row = createReadyRow();

    expect(
      isValidApproval(
        row,
        createApproval(row)
      )
    ).toBe(false);
  });

  it("rejects approval for protected content", () => {
    const row = createProtectedRow();

    expect(
      isValidApproval(
        row,
        createApproval(row)
      )
    ).toBe(false);
  });
});

// ========================================
// APPROVAL LOOKUP
// ========================================

describe("Approval lookup", () => {
  it("finds an approved conflict", () => {
    const row = createConflictRow();

    expect(
      isRowApproved(row, [
        createApproval(row),
      ])
    ).toBe(true);
  });

  it("returns false when approvals are empty", () => {
    expect(
      isRowApproved(
        createConflictRow(),
        []
      )
    ).toBe(false);
  });

  it("does not reuse approval for another conflict", () => {
    const first = createConflictRow();

    const second = createConflictRow({
      row: 3,

      topicId: TOPIC_IDS.secondConflict,
    });

    expect(
      isRowApproved(second, [
        createApproval(first),
      ])
    ).toBe(false);
  });
});

// ========================================
// SELECTED CONFLICTS
// ========================================

describe("Selected conflicts", () => {
  it("returns selected conflicts in replace mode", () => {
    const ready = createReadyRow();

    const conflict = createConflictRow();

    expect(
      getSelectedConflicts(
        [ready, conflict],
        [1, 2],
        "replace"
      )
    ).toEqual([conflict]);
  });

  it("ignores conflicts in skip mode", () => {
    expect(
      getSelectedConflicts(
        [createConflictRow()],
        [2],
        "skip"
      )
    ).toEqual([]);
  });

  it("ignores unselected conflicts", () => {
    expect(
      getSelectedConflicts(
        [createConflictRow()],
        [],
        "replace"
      )
    ).toEqual([]);
  });
});

// ========================================
// APPROVAL SUMMARY
// ========================================

describe("Approval summary", () => {
  it("calculates pending and approved conflicts", () => {
    const first = createConflictRow();

    const second = createConflictRow({
      row: 3,

      topicId: TOPIC_IDS.secondConflict,
    });

    const summary = getApprovalSummary(
      [first, second],
      [2, 3],
      "replace",
      [createApproval(first)]
    );

    expect(summary.total).toBe(2);

    expect(summary.approved).toBe(1);

    expect(summary.pending).toBe(1);

    expect(summary.percentage).toBe(50);

    expect(summary.allApproved).toBe(false);

    expect(summary.pendingRows).toEqual([
      second,
    ]);
  });

  it("reports all conflicts approved", () => {
    const row = createConflictRow();

    const summary = getApprovalSummary(
      [row],
      [2],
      "replace",
      [createApproval(row)]
    );

    expect(summary.pending).toBe(0);

    expect(summary.percentage).toBe(100);

    expect(summary.allApproved).toBe(true);
  });

  it("allows ready lessons without approval", () => {
    const summary = getApprovalSummary(
      [createReadyRow()],
      [1],
      "skip",
      []
    );

    expect(summary.total).toBe(0);

    expect(summary.allApproved).toBe(true);
  });
});

// ========================================
// IMPORT EXECUTION GUARD
// ========================================

describe("Import execution guard", () => {
  it("blocks an unapproved replacement", () => {
    expect(() =>
      assertConflictApprovals(
        [createConflictRow()],
        [2],
        "replace",
        []
      )
    ).toThrow(/require comparison approval/i);
  });

  it("allows an approved replacement", () => {
    const row = createConflictRow();

    expect(() =>
      assertConflictApprovals(
        [row],
        [2],
        "replace",
        [createApproval(row)]
      )
    ).not.toThrow();
  });

  it("blocks replacement after approval revocation", () => {
    const row = createConflictRow();

    const approvals = [
      createApproval(row),
    ];

    expect(() =>
      assertConflictApprovals(
        [row],
        [2],
        "replace",
        approvals
      )
    ).not.toThrow();

    expect(() =>
      assertConflictApprovals(
        [row],
        [2],
        "replace",
        []
      )
    ).toThrow();
  });

  it("blocks stale approval during execution", () => {
    const row = createConflictRow();

    const approval = createApproval(row);

    expect(() =>
      assertConflictApprovals(
        [
          {
            ...row,
            updatedAt: NEW_UPDATED_AT,
          },
        ],
        [2],
        "replace",
        [approval]
      )
    ).toThrow();
  });

  it("allows other lessons when conflict is deselected", () => {
    expect(() =>
      assertConflictApprovals(
        [
          createReadyRow(),
          createConflictRow(),
        ],
        [1],
        "replace",
        []
      )
    ).not.toThrow();
  });
});
