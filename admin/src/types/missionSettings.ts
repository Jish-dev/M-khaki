
export type MissionExamType =
  | "CPO"
  | "APB";

export type MissionLanguage =
  "ml";

export type MissionTimezone =
  "Asia/Kolkata";

// ========================================
// MISSION GENERAL SETTINGS
// ========================================

export interface MissionGeneralSettings {
  missionName: string;

  startDate: string;

  totalDays: number;
}

// ========================================
// STUDY SETTINGS
// ========================================

export interface MissionStudySettings {
  dailyMinutes: number;
}

// ========================================
// EXAM SETTINGS
// ========================================

export interface MissionExamSettings {
  targetYear: number;

  examTypes: MissionExamType[];
}

// ========================================
// REGIONAL SETTINGS
// ========================================

export interface MissionRegionalSettings {
  language: MissionLanguage;

  timezone: MissionTimezone;
}

// ========================================
// MISSION PHASE
// ========================================

export interface MissionPhase {
  id: number;

  name: string;

  nameMl: string;

  startDay: number;

  endDay: number;
}

// ========================================
// COMPLETE CONFIGURATION
// ========================================

export interface MissionConfiguration {
  general: MissionGeneralSettings;

  study: MissionStudySettings;

  exam: MissionExamSettings;

  regional: MissionRegionalSettings;

  phases: MissionPhase[];
}

// ========================================
// SAVED MISSION SETTINGS
// ========================================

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

// ========================================
// UPDATE REQUEST
// ========================================

export interface UpdateMissionSettingsRequest {
  expectedVersion: number;

  configuration: MissionConfiguration;
}

// ========================================
// API RESPONSE
// ========================================

export interface MissionSettingsResponse {
  success: boolean;

  message?: string;

  data: MissionSettingsData;
}

// ========================================
// VALIDATION
// ========================================

export type MissionValidationErrors =
  Record<string, string>;

export interface MissionValidationResult {
  isValid: boolean;

  errors: MissionValidationErrors;
}

// ========================================
// PHASE PREVIEW
// ========================================

export interface MissionPhasePreview
  extends MissionPhase {
  durationDays: number;

  startDate: string;

  endDate: string;

  totalStudyMinutes: number;

  totalStudyHours: number;
}

// ========================================
// MISSION PREVIEW
// ========================================

export interface MissionSettingsPreview {
  startDate: string;

  endDate: string;

  totalDays: number;

  dailyMinutes: number;

  dailyHours: number;

  totalStudyMinutes: number;

  totalStudyHours: number;

  totalPhases: number;

  examLabel: string;

  phases: MissionPhasePreview[];
}
