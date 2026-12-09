
import type {
  DateFormat,
} from "../types/platform";

type DateInput =
  | string
  | number
  | Date
  | null
  | undefined;

// ========================================
// FORMAT DATE
// ========================================

export function formatPlatformDate(
  value: DateInput,

  format: DateFormat = "DD/MM/YYYY",

  timezone = "Asia/Kolkata"
): string {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "—";
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const parts =
    new Intl.DateTimeFormat(
      "en-GB",
      {
        timeZone: timezone,
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }
    ).formatToParts(date);

  const day =
    parts.find(
      (part) => part.type === "day"
    )?.value;

  const month =
    parts.find(
      (part) => part.type === "month"
    )?.value;

  const year =
    parts.find(
      (part) => part.type === "year"
    )?.value;

  if (!day || !month || !year) {
    return "—";
  }

  switch (format) {
    case "DD-MM-YYYY":
      return `${day}-${month}-${year}`;

    case "YYYY-MM-DD":
      return `${year}-${month}-${day}`;

    case "DD/MM/YYYY":
    default:
      return `${day}/${month}/${year}`;
  }
}

// ========================================
// FORMAT DATE & TIME
// ========================================

export function formatPlatformDateTime(
  value: DateInput,

  format: DateFormat = "DD/MM/YYYY",

  timezone = "Asia/Kolkata"
): string {
  const formattedDate =
    formatPlatformDate(
      value,
      format,
      timezone
    );

  if (
    formattedDate === "—" ||
    value === null ||
    value === undefined
  ) {
    return "—";
  }

  const date =
    value instanceof Date
      ? value
      : new Date(value);

  const formattedTime =
    new Intl.DateTimeFormat(
      "en-IN",
      {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }
    ).format(date);

  return `${formattedDate}, ${formattedTime}`;
}
