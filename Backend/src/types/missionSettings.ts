
export type MissionExamType =
  | "CPO"
  | "APB";

export type MissionLanguage = "ml";

export type MissionTimezone =
  "Asia/Kolkata";

export interface MissionPhase {
  id: number;

  name: string;

  nameMl: string;

  startDay: number;

  endDay: number;
}

export interface MissionGeneralSettings {
  missionName: string;

  startDate: string;

  totalDays: number;
}

export interface MissionStudySettings {
  dailyMinutes: number;
}

export interface MissionExamSettings {
  targetYear: number;

  examTypes: MissionExamType[];
}

export interface MissionRegionalSettings {
  language: MissionLanguage;

  timezone: MissionTimezone;
}

export interface MissionConfiguration {
  general: MissionGeneralSettings;

  study: MissionStudySettings;

  exam: MissionExamSettings;

  regional: MissionRegionalSettings;

  phases: MissionPhase[];
}

export interface MissionSettingsData
  extends MissionConfiguration {
  id: string;

  version: number;

  totalStudyMinutes: number;

  totalStudyHours: number;

  endDate: string;

  updatedBy: string | null;

  createdAt: string;

  updatedAt: string;
}
