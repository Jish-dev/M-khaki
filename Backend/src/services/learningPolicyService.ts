
import {
  getLearningSettings,
} from "./learningSettingsService.js";

import {
  getStudentPreferences,
} from "./studentPreferencesService.js";

import type {
  LessonCompletionSettings,
  ReadingProgressSettings,
  RevisionSettings,
  LearningPreferences,
} from "../types/learningSettings.js";

// ========================================
// EFFECTIVE STUDENT LEARNING POLICY
// ========================================

export interface StudentLearningPolicy {
  completion: LessonCompletionSettings;

  reading: ReadingProgressSettings;

  revision: RevisionSettings;

  preferences: LearningPreferences;

  policyVersion: number;

  preferencesVersion: number;
}

// ========================================
// RESOLVE LEARNING POLICY
// ========================================

export async function getStudentLearningPolicy(
  authenticatedStudentId: string
): Promise<StudentLearningPolicy> {
  const settings =
    await getLearningSettings();

  const student =
    await getStudentPreferences(
      authenticatedStudentId
    );

  return {
    completion:
      settings.completion,

    reading:
      settings.reading,

    revision:
      settings.revision,

    preferences:
      student.toObject().preferences,

    policyVersion:
      settings.version,

    preferencesVersion:
      student.version,
  };
}
