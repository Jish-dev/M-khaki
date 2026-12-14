
import type {
  MissionExamType,
} from "../types/missionSettings.js";

// ========================================
// EXAM DEFINITION
// ========================================

export interface ExamDefinition {
  code: MissionExamType;

  name: string;

  nameMl: string;

  authority: string;

  description: string;
}

// ========================================
// SUPPORTED EXAMS
// ========================================

export const EXAM_CONFIG:
  Readonly<
    Record<
      MissionExamType,
      Readonly<ExamDefinition>
    >
  > = {
    CPO: {
      code: "CPO",

      name: "Civil Police Officer",

      nameMl:
        "സിവിൽ പോലീസ് ഓഫീസർ",

      authority: "Kerala PSC",

      description:
        "Preparation for Civil Police Officer recruitment examinations.",
    },

    APB: {
      code: "APB",

      name: "Armed Police Battalion",

      nameMl:
        "ആംഡ് പോലീസ് ബറ്റാലിയൻ",

      authority: "Kerala PSC",

      description:
        "Preparation for Armed Police Battalion recruitment examinations.",
    },
  };

// ========================================
// SUPPORTED EXAM TYPES
// ========================================

export const SUPPORTED_EXAM_TYPES:
  readonly MissionExamType[] = [
    "CPO",
    "APB",
  ];

// ========================================
// GET EXAM DEFINITION
// ========================================

export const getExamDefinition = (
  examType: MissionExamType
): Readonly<ExamDefinition> => {
  const definition =
    EXAM_CONFIG[examType];

  if (!definition) {
    throw new Error(
      `Unsupported exam type: ${examType}`
    );
  }

  return definition;
};
