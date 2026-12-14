
import type {
  MissionExamType,
} from "./missionSettings.js";

// ========================================
// EXAM TARGET MODE
// ========================================

export type ExamTargetMode =
  | "single"
  | "combined";

// ========================================
// TOPIC MATCH MODE
// ========================================

export type ExamMatchMode =
  | "any"
  | "all";

// ========================================
// EXAM TARGET CONFIGURATION
// ========================================

export interface ExamTargetConfig {
  targetYear: number;

  examTypes:
    readonly MissionExamType[];
}

// ========================================
// EXAM TARGET DETAILS
// ========================================

export interface ExamTargetDetails {
  code: MissionExamType;

  name: string;

  nameMl: string;

  authority: string;

  description: string;

  targetYear: number;
}

// ========================================
// EXAM TARGET OVERVIEW
// ========================================

export interface ExamTargetOverview {
  targetYear: number;

  examTypes: MissionExamType[];

  mode: ExamTargetMode;

  totalExams: number;

  displayName: string;

  exams: ExamTargetDetails[];
}

// ========================================
// EXAM COMPATIBLE TOPIC
// ========================================

export interface ExamCompatibleTopic {
  examTypes:
    readonly MissionExamType[];
}
