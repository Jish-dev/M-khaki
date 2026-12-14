
import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import type {
  MissionCalendar,
  MissionCalendarConfig,
} from "../models/missionCalendar.js";

// ========================================
// CONSTANTS
// ========================================

const DAY_MS = 24 * 60 * 60 * 1000;

const MISSION_TIMEZONE =
  "Asia/Kolkata";

// ========================================
// EXISTING MISSION CONFIGURATION
// ========================================

const DEFAULT_CALENDAR_CONFIG:
  Readonly<MissionCalendarConfig> =
    Object.freeze({
      startDate:
        STUDY_CONFIG.startDate,

      totalDays:
        STUDY_CONFIG.totalDays,
    });

// ========================================
// DATE VALIDATION
// ========================================

export const isValidMissionDate = (
  value: string
): boolean => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(
    `${value}T00:00:00.000Z`
  );

  if (
    Number.isNaN(date.getTime())
  ) {
    return false;
  }

  return (
    date.toISOString().slice(0, 10) ===
    value
  );
};

// ========================================
// CONFIGURATION VALIDATION
// ========================================

const validateCalendarConfig = (
  config: MissionCalendarConfig
): void => {
  if (
    !isValidMissionDate(
      config.startDate
    )
  ) {
    throw new Error(
      "Invalid mission start date"
    );
  }

  if (
    !Number.isSafeInteger(
      config.totalDays
    ) ||
    config.totalDays < 1
  ) {
    throw new Error(
      "Invalid mission duration"
    );
  }
};

// ========================================
// IST DATE STRING
// ========================================

export const getISTDateString = (
  date: Date = new Date()
): string => {
  if (
    Number.isNaN(date.getTime())
  ) {
    throw new Error("Invalid date");
  }

  const parts =
    new Intl.DateTimeFormat(
      "en-GB",
      {
        timeZone:
          MISSION_TIMEZONE,

        year: "numeric",

        month: "2-digit",

        day: "2-digit",
      }
    ).formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  if (!year || !month || !day) {
    throw new Error(
      "Unable to format mission date"
    );
  }

  return `${year}-${month}-${day}`;
};

// ========================================
// ADD CALENDAR DAYS
// ========================================

export const addMissionDays = (
  startDate: string,
  days: number
): string => {
  if (
    !isValidMissionDate(startDate)
  ) {
    throw new Error(
      "Invalid mission date"
    );
  }

  if (
    !Number.isSafeInteger(days)
  ) {
    throw new Error(
      "Invalid number of days"
    );
  }

  const date = new Date(
    `${startDate}T00:00:00.000Z`
  );

  date.setUTCDate(
    date.getUTCDate() + days
  );

  if (
    Number.isNaN(date.getTime())
  ) {
    throw new Error(
      "Mission date exceeds supported range"
    );
  }

  const result =
    date.toISOString().slice(0, 10);

  if (!isValidMissionDate(result)) {
    throw new Error(
      "Mission date exceeds supported range"
    );
  }

  return result;
};

// ========================================
// MISSION END DATE
// ========================================

export const getMissionEndDate = (
  config: MissionCalendarConfig =
    DEFAULT_CALENDAR_CONFIG
): string => {
  validateCalendarConfig(config);

  return addMissionDays(
    config.startDate,
    config.totalDays - 1
  );
};

// ========================================
// SPECIFIC MISSION DAY DATE
// ========================================

export const getMissionDateForDay = (
  day: number,
  config: MissionCalendarConfig =
    DEFAULT_CALENDAR_CONFIG
): string => {
  validateCalendarConfig(config);

  if (
    !Number.isInteger(day) ||
    day < 1 ||
    day > config.totalDays
  ) {
    throw new Error(
      `Mission day must be between 1 and ${config.totalDays}`
    );
  }

  return addMissionDays(
    config.startDate,
    day - 1
  );
};

// ========================================
// CURRENT MISSION DAY
// ========================================

export const getMissionDay = (
  date: Date = new Date(),

  config: MissionCalendarConfig =
    DEFAULT_CALENDAR_CONFIG
): number => {
  validateCalendarConfig(config);

  const today =
    getISTDateString(date);

  const startTime = Date.parse(
    `${config.startDate}T00:00:00Z`
  );

  const currentTime = Date.parse(
    `${today}T00:00:00Z`
  );

  return (
    Math.floor(
      (currentTime - startTime) /
        DAY_MS
    ) + 1
  );
};

// ========================================
// COMPLETE MISSION CALENDAR
// ========================================

export const getMissionCalendar = (
  date: Date = new Date(),

  config: MissionCalendarConfig =
    DEFAULT_CALENDAR_CONFIG
): MissionCalendar => {
  validateCalendarConfig(config);

  const missionDay =
    getMissionDay(date, config);

  const totalDays =
    config.totalDays;

  const hasStarted =
    missionDay >= 1;

  const hasEnded =
    missionDay > totalDays;

  const currentDay = Math.min(
    Math.max(missionDay, 1),
    totalDays
  );

  const elapsedDays = Math.min(
    Math.max(missionDay - 1, 0),
    totalDays
  );

  const remainingDays =
    totalDays - elapsedDays;

  return {
    today: getISTDateString(date),

    startDate: config.startDate,

    endDate:
      getMissionEndDate(config),

    missionDay,

    currentDay,

    totalDays,

    elapsedDays,

    remainingDays,

    daysUntilStart: Math.max(
      1 - missionDay,
      0
    ),

    hasStarted,

    hasEnded,

    status: !hasStarted
      ? "upcoming"
      : hasEnded
        ? "ended"
        : "active",
  };
};
