
import type {
  LessonCompletionSettings,
} from "../types/learningSettings.js";

// ========================================
// COMPLETION EVIDENCE
// ========================================

export interface LessonCompletionEvidence {
  readingPercentage: number;

  activeSeconds: number;

  assessmentPassed: boolean;
}

// ========================================
// COMPLETION RESULT
// ========================================

export interface LessonCompletionResult {
  eligible: boolean;

  unmet: string[];
}

// ========================================
// EVALUATE COMPLETION
// ========================================

export function evaluateCompletion(
  policy: LessonCompletionSettings,

  evidence: LessonCompletionEvidence
): LessonCompletionResult {
  const unmet: string[] = [];

  // ======================================
  // MANUAL COMPLETION
  // ======================================

  if (policy.mode === "manual") {
    return {
      eligible: true,

      unmet: [],
    };
  }

  // ======================================
  // READING PERCENTAGE
  // ======================================

  if (
    policy.minimumReadingPercentage > 0 &&
    (
      !Number.isFinite(
        evidence.readingPercentage
      ) ||
      evidence.readingPercentage <
        policy.minimumReadingPercentage ||
      evidence.readingPercentage > 100
    )
  ) {
    unmet.push(
      "readingPercentage"
    );
  }

  // ======================================
  // ACTIVE READING TIME
  // ======================================

  if (
    policy.minimumReadingSeconds > 0 &&
    (
      !Number.isFinite(
        evidence.activeSeconds
      ) ||
      evidence.activeSeconds <
        policy.minimumReadingSeconds
    )
  ) {
    unmet.push(
      "activeSeconds"
    );
  }

  // ======================================
  // LESSON ASSESSMENT
  // ======================================

  if (
    policy.assessmentRequired &&
    evidence.assessmentPassed !== true
  ) {
    unmet.push(
      "assessment"
    );
  }

  // ======================================
  // RESULT
  // ======================================

  return {
    eligible:
      unmet.length === 0,

    unmet,
  };
}
