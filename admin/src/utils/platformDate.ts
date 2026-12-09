// ========================================
// PLATFORM DATE FORMATTING
// MISSION KHAKI
// ========================================

export type PlatformDateFormat =
  | "DD/MM/YYYY"
  | "DD-MM-YYYY"
  | "YYYY-MM-DD";

export interface PlatformDateOptions {
  dateFormat?: PlatformDateFormat;
  timezone?: string;
  includeTime?: boolean;
}

// ========================================
// DEFAULT CONFIGURATION
// ========================================

const DEFAULT_DATE_FORMAT: PlatformDateFormat =
  "DD/MM/YYYY";

const DEFAULT_TIMEZONE =
  "Asia/Kolkata";

const EMPTY_DATE =
  "Not available";

// ========================================
// FORMAT PLATFORM DATE
// ========================================

export function formatPlatformDate(
  value: string | Date | null | undefined,

  options: PlatformDateOptions = {}
): string {
  if (!value) {
    return EMPTY_DATE;
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return EMPTY_DATE;
  }

  const {
    dateFormat = DEFAULT_DATE_FORMAT,
    timezone = DEFAULT_TIMEZONE,
    includeTime = false,
  } = options;

  try {
    const formatter =
      new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: timezone,
      });

    const parts =
      formatter.formatToParts(date);

    const day =
      parts.find(
        (part) => part.type === "day"
      )?.value ?? "";

    const month =
      parts.find(
        (part) => part.type === "month"
      )?.value ?? "";

    const year =
      parts.find(
        (part) => part.type === "year"
      )?.value ?? "";

    let formattedDate: string;

    switch (dateFormat) {
      case "DD-MM-YYYY":
        formattedDate =
          `${day}-${month}-${year}`;
        break;

      case "YYYY-MM-DD":
        formattedDate =
          `${year}-${month}-${day}`;
        break;

      case "DD/MM/YYYY":
      default:
        formattedDate =
          `${day}/${month}/${year}`;
        break;
    }

    if (!includeTime) {
      return formattedDate;
    }

    const formattedTime =
      new Intl.DateTimeFormat("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: timezone,
      }).format(date);

    return `${formattedDate}, ${formattedTime}`;
  } catch {
    return EMPTY_DATE;
  }
}

// ========================================
// FORMAT DATE AND TIME
// ========================================

export function formatPlatformDateTime(
  value: string | Date | null | undefined,

  options: PlatformDateOptions = {}
): string {
  return formatPlatformDate(value, {
    ...options,
    includeTime: true,
  });
}