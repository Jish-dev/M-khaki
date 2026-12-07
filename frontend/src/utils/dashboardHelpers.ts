const SUBJECT_NAMES: Record<string, string> = {
  history: "History",
  geography: "Geography",
  constitution: "Indian Constitution",
  economics: "Economics",
  science: "Science",
  gk: "General Knowledge",
  mathematics: "Mathematics",
  "mental-ability": "Mental Ability",
  english: "English",
  malayalam: "Malayalam",
  "current-affairs": "Current Affairs",
  "special-topics": "Special Topics",
  revision: "Revision",
  "mock-test": "Mock Test",
};

export const getSubjectName = (
  subject: string
): string => {
  return (
    SUBJECT_NAMES[subject] ??
    subject
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) =>
        char.toUpperCase()
      )
  );
};

export const formatDuration = (
  minutes: number
): string => {

  const hours = Math.floor(minutes / 60);

  const remaining = minutes % 60;

  if (hours === 0) {
    return `${remaining}m`;
  }

  return remaining
    ? `${hours}h ${remaining}m`
    : `${hours}h`;
};

export const formatDashboardDate = (
  date: string
): string => {
  return new Intl.DateTimeFormat(
    "en-GB",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }
  ).format(new Date(date));
};