
// ========================================
// VALIDATE READING PERCENTAGE
// ========================================

export function isValidReadingProgress(
  value: number
): boolean {
  return (
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
  );
}

// ========================================
// NORMALIZE READING PERCENTAGE
// ========================================

export function normalizeReadingProgress(
  value: number
): number {
  if (!isValidReadingProgress(value)) {
    throw new RangeError(
      "Reading progress must be between 0 and 100"
    );
  }

  return Math.round(
    value * 100
  ) / 100;
}

// ========================================
// MERGE READING PROGRESS
// ========================================

export function mergeReadingProgress(
  previous: number,

  incoming: number
): number {
  const previousProgress =
    normalizeReadingProgress(
      previous
    );

  const incomingProgress =
    normalizeReadingProgress(
      incoming
    );

  return Math.max(
    previousProgress,

    incomingProgress
  );
}

// ========================================
// READING PROGRESS STATUS
// ========================================

export function getReadingProgressStatus(
  percentage: number
):
  | "not-started"
  | "in-progress"
  | "fully-read" {
  const progress =
    normalizeReadingProgress(
      percentage
    );

  if (progress === 0) {
    return "not-started";
  }

  if (progress === 100) {
    return "fully-read";
  }

  return "in-progress";
}
