import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

const DAY_MS = 24 * 60 * 60 * 1000;

export const getISTDateString = (
  date: Date = new Date()
): string => {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Asia/Kolkata",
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

  return `${year}-${month}-${day}`;
};

export const getMissionDay = (
  date: Date = new Date()
): number => {
  const today = getISTDateString(date);

  const startTime = Date.parse(
    `${STUDY_CONFIG.startDate}T00:00:00Z`
  );

  const currentTime = Date.parse(
    `${today}T00:00:00Z`
  );

  return (
    Math.floor(
      (currentTime - startTime) / DAY_MS
    ) + 1
  );
};

export const getMissionCalendar = (
  date: Date = new Date()
) => {
  const missionDay = getMissionDay(date);

  const totalDays = STUDY_CONFIG.totalDays;

  const hasStarted = missionDay >= 1;

  const hasEnded = missionDay > totalDays;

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

  const endDate = new Date(
    `${STUDY_CONFIG.startDate}T00:00:00Z`
  );

  endDate.setUTCDate(
    endDate.getUTCDate() + totalDays - 1
  );

  return {
    today: getISTDateString(date),

    startDate: STUDY_CONFIG.startDate,

    endDate: endDate
      .toISOString()
      .slice(0, 10),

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