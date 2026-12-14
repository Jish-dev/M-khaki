
import type {
  MissionPhase,
} from "./missionSettings.js";

export type MissionPhaseStatus =
  | "upcoming"
  | "active"
  | "ended";

export interface MissionPhaseSchedule
  extends MissionPhase {
  durationDays: number;

  startDate: string;

  endDate: string;

  totalStudyMinutes: number;

  totalStudyHours: number;

  elapsedDays: number;

  remainingDays: number;

  calendarPercentage: number;

  status: MissionPhaseStatus;
}

export interface MissionPhaseConfig {
  startDate: string;

  totalDays: number;

  dailyMinutes: number;

  phases: readonly MissionPhase[];
}

export interface MissionPhaseOverview {
  totalPhases: number;

  totalDays: number;

  totalStudyMinutes: number;

  totalStudyHours: number;

  currentPhase: MissionPhaseSchedule | null;

  phases: MissionPhaseSchedule[];
}
