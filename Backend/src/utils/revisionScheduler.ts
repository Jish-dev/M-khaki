
import type {
  RevisionSettings,
} from "../types/learningSettings.js";

import {
  revisionIntervalsSchema,
} from "../validators/learningSettingsValidator.js";

// ========================================
// REVISION SCHEDULE ITEM
// ========================================

export interface RevisionScheduleItem {
  stage: number;

  offsetDays: number;

  dueDate: string;
}

// ========================================
// VALIDATE CALENDAR DATE
// ========================================

export function isValidRevisionDate(
  value: string
): boolean {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  if (
    !Number.isFinite(
      date.getTime()
    )
  ) {
    return false;
  }

  return (
    date.toISOString().slice(0, 10) ===
    value
  );
}

// ========================================
// ADD CALENDAR DAYS
// ========================================

export function addRevisionDays(
  startDate: string,

  days: number
): string {
  if (!isValidRevisionDate(startDate)) {
    throw new RangeError(
      "Invalid revision start date"
    );
  }

  if (
    !Number.isSafeInteger(days) ||
    days < 0
  ) {
    throw new RangeError(
      "Invalid revision interval"
    );
  }

  const date = new Date(
    `${startDate}T00:00:00.000Z`
  );

  date.setUTCDate(
    date.getUTCDate() + days
  );

  if (
    !Number.isFinite(
      date.getTime()
    )
  ) {
    throw new RangeError(
      "Invalid revision date range"
    );
  }

  const result =
    date.toISOString().slice(0, 10);

  if (!isValidRevisionDate(result)) {
    throw new RangeError(
      "Revision date is outside the supported range"
    );
  }

  return result;
}

// ========================================
// BUILD PERSONAL REVISION SCHEDULE
// ========================================

export function buildRevisionSchedule(
  completedDate: string,

  policy: RevisionSettings
): RevisionScheduleItem[] {
  if (!policy.enabled) {
    return [];
  }

  if (
    !isValidRevisionDate(
      completedDate
    )
  ) {
    throw new RangeError(
      "Invalid lesson completion date"
    );
  }

  const intervals =
    revisionIntervalsSchema.parse(
      policy.intervals
    );

  return intervals.map(
    (days, index) => ({
      stage: index + 1,

      offsetDays: days,

      dueDate:
        addRevisionDays(
          completedDate,
          days
        ),
    })
  );
}
