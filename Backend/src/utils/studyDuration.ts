
import {
  MISSION_SETTINGS_LIMITS,
} from "../config/missionDefaults.js";

// ========================================
// TYPES
// ========================================

export type StudyDayType =
  | "regular"
  | "weekly-mock"
  | "final-phase";

export interface StudyDurationAllocation {
  totalMinutes: number;

  dayType: StudyDayType;

  durations: number[];
}

// ========================================
// DEFAULT DURATION WEIGHTS
// ========================================

const STUDY_DURATION_WEIGHTS = {
  regular: [
    60,
    60,
    45,
    45,
    15,
    15,
  ],

  "weekly-mock": [
    90,
    60,
    60,
    30,
  ],

  "final-phase": [
    90,
    60,
    30,
    30,
    30,
  ],
} as const;

// ========================================
// DAILY TARGET VALIDATION
// ========================================

export const isValidDailyStudyTarget = (
  dailyMinutes: number
): boolean => {
  return (
    Number.isInteger(dailyMinutes) &&

    dailyMinutes >=
      MISSION_SETTINGS_LIMITS
        .minDailyMinutes &&

    dailyMinutes <=
      MISSION_SETTINGS_LIMITS
        .maxDailyMinutes &&

    dailyMinutes % 15 === 0
  );
};

// ========================================
// ALLOCATE STUDY MINUTES
// ========================================

export const allocateStudyMinutes = (
  totalMinutes: number,

  weights: readonly number[]
): number[] => {
  if (
    !isValidDailyStudyTarget(
      totalMinutes
    )
  ) {
    throw new Error(
      "Invalid daily study target"
    );
  }

  if (
    weights.length === 0 ||

    weights.some(
      (weight) =>
        !Number.isSafeInteger(weight) ||
        weight <= 0
    )
  ) {
    throw new Error(
      "Invalid study duration weights"
    );
  }

  const totalWeight = weights.reduce(
    (sum, weight) => sum + weight,
    0
  );

  if (
    !Number.isSafeInteger(totalWeight) ||
    !Number.isSafeInteger(
      totalWeight * totalMinutes
    )
  ) {
    throw new Error(
      "Study duration weights exceed supported range"
    );
  }

  // Calculate proportional allocations.

  const allocations = weights.map(
    (weight, index) => {
      const numerator =
        weight * totalMinutes;

      return {
        index,

        minutes: Math.floor(
          numerator / totalWeight
        ),

        remainder:
          numerator % totalWeight,
      };
    }
  );

  const allocatedMinutes =
    allocations.reduce(
      (sum, allocation) =>
        sum + allocation.minutes,
      0
    );

  const remainingMinutes =
    totalMinutes - allocatedMinutes;

  // Largest remainder allocation.
  // Resolve ties using original task order.

  const rankedAllocations = [
    ...allocations,
  ].sort(
    (a, b) =>
      b.remainder - a.remainder ||
      a.index - b.index
  );

  for (
    let index = 0;
    index < remainingMinutes;
    index++
  ) {
    rankedAllocations[index]
      .minutes++;
  }

  const durations = allocations.map(
    (allocation) =>
      allocation.minutes
  );

  // ======================================
  // FINAL ALLOCATION VALIDATION
  // ======================================

  const finalTotal = durations.reduce(
    (sum, duration) =>
      sum + duration,
    0
  );

  if (
    finalTotal !== totalMinutes
  ) {
    throw new Error(
      "Study duration allocation mismatch"
    );
  }

  if (
    durations.some(
      (duration) => duration < 1
    )
  ) {
    throw new Error(
      "Every study task must have a positive duration"
    );
  }

  return durations;
};

// ========================================
// DAY TYPE ALLOCATION
// ========================================

export const getStudyDurationAllocation = (
  dayType: StudyDayType,

  dailyMinutes: number
): StudyDurationAllocation => {
  const weights =
    STUDY_DURATION_WEIGHTS[dayType];

  if (!weights) {
    throw new Error(
      "Invalid study day type"
    );
  }

  const durations =
    allocateStudyMinutes(
      dailyMinutes,
      weights
    );

  return {
    totalMinutes: dailyMinutes,

    dayType,

    durations,
  };
};

// ========================================
// TOTAL MISSION STUDY HOURS
// ========================================

export const calculateMissionStudyHours = (
  totalDays: number,

  dailyMinutes: number
): number => {
  if (
    !Number.isSafeInteger(totalDays) ||
    totalDays < 1
  ) {
    throw new Error(
      "Invalid mission duration"
    );
  }

  if (
    !isValidDailyStudyTarget(
      dailyMinutes
    )
  ) {
    throw new Error(
      "Invalid daily study target"
    );
  }

  const totalMinutes =
    totalDays * dailyMinutes;

  if (
    !Number.isSafeInteger(totalMinutes)
  ) {
    throw new Error(
      "Total study duration exceeds supported range"
    );
  }

  return Number(
    (totalMinutes / 60).toFixed(2)
  );
};
