
import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  getExamDefinition,
} from "../config/examConfig.js";

import {
  missionExamSchema,
} from "../validators/missionSettingsValidator.js";

import type {
  MissionExamType,
  MissionExamSettings,
} from "../types/missionSettings.js";

import type {
  ExamTargetConfig,
  ExamTargetDetails,
  ExamTargetOverview,
  ExamCompatibleTopic,
  ExamMatchMode,
} from "../types/examTarget.js";

// ========================================
// DEFAULT EXAM CONFIGURATION
// ========================================

const DEFAULT_EXAM_CONFIG:
  ExamTargetConfig = {
    targetYear:
      STUDY_CONFIG.targetYear,

    examTypes:
      STUDY_CONFIG.examTypes,
  };

// ========================================
// VALIDATE EXAM CONFIGURATION
// ========================================

export const validateExamTargets = (
  config: ExamTargetConfig
): MissionExamSettings => {
  const result =
    missionExamSchema.safeParse({
      targetYear:
        config.targetYear,

      examTypes: [
        ...config.examTypes,
      ],
    });

  if (!result.success) {
    const message =
      result.error.issues
        .map(
          (issue) =>
            `${issue.path.join(".")}: ${issue.message}`
        )
        .join("; ");

    throw new Error(
      `Invalid exam configuration: ${message}`
    );
  }

  return result.data;
};

// ========================================
// GET EXAM TARGET DETAILS
// ========================================

export const getExamTargetDetails = (
  config: ExamTargetConfig =
    DEFAULT_EXAM_CONFIG
): ExamTargetDetails[] => {
  const validated =
    validateExamTargets(
      config
    );

  return validated.examTypes.map(
    (examType) => {
      const definition =
        getExamDefinition(
          examType
        );

      return {
        code:
          definition.code,

        name:
          definition.name,

        nameMl:
          definition.nameMl,

        authority:
          definition.authority,

        description:
          definition.description,

        targetYear:
          validated.targetYear,
      };
    }
  );
};

// ========================================
// GET EXAM TARGET OVERVIEW
// ========================================

export const getExamTargetOverview = (
  config: ExamTargetConfig =
    DEFAULT_EXAM_CONFIG
): ExamTargetOverview => {
  const validated =
    validateExamTargets(
      config
    );

  const exams =
    getExamTargetDetails(
      validated
    );

  const examTypes = [
    ...validated.examTypes,
  ];

  return {
    targetYear:
      validated.targetYear,

    examTypes,

    mode:
      examTypes.length === 1
        ? "single"
        : "combined",

    totalExams:
      examTypes.length,

    displayName:
      `${examTypes.join(" & ")} ${validated.targetYear}`,

    exams,
  };
};

// ========================================
// CHECK TARGETED EXAM
// ========================================

export const isExamTargeted = (
  examType: MissionExamType,

  config: ExamTargetConfig =
    DEFAULT_EXAM_CONFIG
): boolean => {
  const validated =
    validateExamTargets(
      config
    );

  return validated.examTypes.includes(
    examType
  );
};

// ========================================
// CHECK TOPIC COMPATIBILITY
// ========================================

export const isTopicExamCompatible = (
  topic: ExamCompatibleTopic,

  config: ExamTargetConfig =
    DEFAULT_EXAM_CONFIG,

  matchMode: ExamMatchMode = "any"
): boolean => {
  const validated =
    validateExamTargets(
      config
    );

  if (
    !Array.isArray(topic.examTypes) ||
    topic.examTypes.length === 0
  ) {
    return false;
  }

  if (
    matchMode !== "any" &&
    matchMode !== "all"
  ) {
    throw new Error(
      "Invalid exam match mode"
    );
  }

  if (matchMode === "all") {
    return validated.examTypes.every(
      (examType) =>
        topic.examTypes.includes(
          examType
        )
    );
  }

  return validated.examTypes.some(
    (examType) =>
      topic.examTypes.includes(
        examType
      )
  );
};

// ========================================
// FILTER EXAM COMPATIBLE TOPICS
// ========================================

export const filterTopicsByExam = <
  T extends ExamCompatibleTopic,
>(
  topics: readonly T[],

  config: ExamTargetConfig =
    DEFAULT_EXAM_CONFIG,

  matchMode: ExamMatchMode = "any"
): T[] => {
  const validated =
    validateExamTargets(
      config
    );

  if (
    matchMode !== "any" &&
    matchMode !== "all"
  ) {
    throw new Error(
      "Invalid exam match mode"
    );
  }

  return topics.filter(
    (topic) => {
      if (
        !Array.isArray(
          topic.examTypes
        ) ||
        topic.examTypes.length === 0
      ) {
        return false;
      }

      if (matchMode === "all") {
        return validated.examTypes.every(
          (examType) =>
            topic.examTypes.includes(
              examType
            )
        );
      }

      return validated.examTypes.some(
        (examType) =>
          topic.examTypes.includes(
            examType
          )
      );
    }
  );
};
