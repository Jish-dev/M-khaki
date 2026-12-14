
export interface MissionCalendarConfig {
  startDate: string;

  totalDays: number;
}

export type MissionCalendarStatus =
  | "upcoming"
  | "active"
  | "ended";

export interface MissionCalendar {
  today: string;

  startDate: string;

  endDate: string;

  missionDay: number;

  currentDay: number;

  totalDays: number;

  elapsedDays: number;

  remainingDays: number;

  daysUntilStart: number;

  hasStarted: boolean;

  hasEnded: boolean;

  status: MissionCalendarStatus;
}
