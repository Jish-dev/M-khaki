
import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  STUDY_TOPICS,
} from "../data/studyTopics.js";

import {
  getStudyDurationAllocation,
  isValidDailyStudyTarget,
} from "../utils/studyDuration.js";

import {
  getMissionDateForDay,
  getMissionEndDate,
} from "../utils/missionDate.js";

import {
  getPhaseByDay,
  validateMissionPhases,
} from "../utils/missionPhase.js";

import type {
  MissionPhase,
} from "../types/missionSettings.js";

// ========================================
// TYPES
// ========================================

type TaskType =
  | "study"
  | "revision"
  | "mcq"
  | "mock";

interface StudyTask {
  subject: string;
  topic: string;
  duration: number;
  type: TaskType;
  completed: boolean;
  completedAt: null;
}

interface GeneratedPlan {
  day: number;
  date: Date;
  phase: number;
  title: string;
  description: string;
  targetMinutes: number;
  tasks: StudyTask[];
  status: "pending";
  completedAt: null;
  notes: string;
}

export interface StudyPlanGeneratorOptions {
  startDate?: string;

  phases?: readonly MissionPhase[];
}

// ========================================
// SUBJECT ROTATION GROUPS
// ========================================

const GROUP_ONE = [
  "history",
  "constitution",
  "history",
  "geography",
  "history",
  "economics",
  "constitution",
];

const GROUP_TWO = [
  "science",
  "gk",
  "science",
  "special-topics",
  "gk",
  "science",
];

const GROUP_THREE = [
  "english",
  "english",
  "malayalam",
  "english",
];

const GROUP_FOUR = [
  "mathematics",
  "mental-ability",
];

// ========================================
// STUDY PLAN GENERATOR
// ========================================

export const generateStudyPlans = (
  dailyMinutes: number =
    STUDY_CONFIG.dailyMinutes,

  options: StudyPlanGeneratorOptions = {}
): GeneratedPlan[] => {
  // ======================================
  // VALIDATE DAILY STUDY TARGET
  // ======================================

  if (
    !isValidDailyStudyTarget(
      dailyMinutes
    )
  ) {
    throw new Error(
      "Invalid daily study target"
    );
  }

  // ======================================
  // INITIALIZE MISSION CONFIGURATION
  // ======================================

  const startDate =
    options.startDate ??
    STUDY_CONFIG.startDate;

  const totalDays =
    STUDY_CONFIG.totalDays;

  const phases =
    validateMissionPhases(
      options.phases ??
        STUDY_CONFIG.phases
    );

  const calendarConfig = {
    startDate,

    totalDays,
  };

  // Validate the complete mission
  // date range before generating plans.

  getMissionEndDate(
    calendarConfig
  );

  // ======================================
  // INITIALIZE GENERATOR STATE
  // ======================================

  const plans: GeneratedPlan[] = [];

  const topicCounters: Record<
    string,
    number
  > = {};

  let learningDay = 0;

  // ======================================
  // CREATE STUDY TASK
  // ======================================

  const createTask = (
    subject: string,
    topic: string,
    duration: number,
    type: TaskType
  ): StudyTask => ({
    subject,

    topic,

    duration,

    type,

    completed: false,

    completedAt: null,
  });

  // ======================================
  // GET NEXT SUBJECT TOPIC
  // ======================================

  const getTopicTask = (
    subject: string,
    duration: number,
    phase: number
  ): StudyTask => {
    const topics =
      STUDY_TOPICS[subject];

    if (!topics?.length) {
      throw new Error(
        `Topics missing for ${subject}`
      );
    }

    const index =
      topicCounters[subject] ?? 0;

    const topic =
      topics[index % topics.length];

    topicCounters[subject] =
      index + 1;

    const type: TaskType =
      phase >= 4
        ? "mcq"
        : index >= topics.length
          ? "revision"
          : "study";

    return createTask(
      subject,
      topic,
      duration,
      type
    );
  };

  // ======================================
  // GENERATE MISSION DAYS
  // ======================================

  for (
    let day = 1;
    day <= totalDays;
    day++
  ) {
    // ====================================
    // DYNAMIC MISSION DATE
    // ====================================

    const dateString =
      getMissionDateForDay(
        day,
        calendarConfig
      );

    const date = new Date(
      `${dateString}T00:00:00.000Z`
    );

    // ====================================
    // DYNAMIC MISSION PHASE
    // ====================================

    const phase =
      getPhaseByDay(
        day,
        phases
      );

    if (!phase) {
      throw new Error(
        `Invalid phase for day ${day}`
      );
    }

    // ====================================
    // DETERMINE STUDY DAY TYPE
    // ====================================

    const isMockDay =
      day % 7 === 0;

    const dayType = isMockDay
      ? "weekly-mock"
      : phase.id === 5
        ? "final-phase"
        : "regular";

    // ====================================
    // DYNAMIC DURATION ALLOCATION
    // ====================================

    const allocation =
      getStudyDurationAllocation(
        dayType,
        dailyMinutes
      );

    const durations =
      allocation.durations;

    const tasks: StudyTask[] = [];

    let title = `Day ${day}`;

    let description: string =
      phase.nameMl;

    // ====================================
    // WEEKLY MOCK TEST
    // ====================================

    if (isMockDay) {
      title =
        `Weekly Mock ${day / 7}`;

      description =
        "ആഴ്ചയിലെ പഠന വിലയിരുത്തലും ആവർത്തനവും";

      tasks.push(
        createTask(
          "mock-test",
          "ആഴ്ചയിലെ പഠനവിഷയങ്ങളുടെ മോക്ക് ടെസ്റ്റ്",
          durations[0],
          "mock"
        ),

        createTask(
          "revision",
          "തെറ്റിയ ചോദ്യങ്ങളുടെ വിശകലനം",
          durations[1],
          "revision"
        ),

        createTask(
          "revision",
          "ബുദ്ധിമുട്ടുള്ള വിഷയങ്ങളുടെ ആവർത്തനം",
          durations[2],
          "revision"
        ),

        createTask(
          "current-affairs",
          "ആഴ്ചയിലെ പ്രധാന വാർത്തകൾ",
          durations[3],
          "revision"
        )
      );
    }

    // ====================================
    // FINAL PHASE
    // ====================================

    else if (phase.id === 5) {
      title =
        `${phase.name} — Day ${day}`;

      description =
        "അന്തിമ പരീക്ഷാ പരിശീലനം";

      tasks.push(
        createTask(
          "mock-test",
          "സമ്പൂർണ്ണ പരീക്ഷാ പരിശീലനം",
          durations[0],
          "mock"
        ),

        createTask(
          "revision",
          "മോക്ക് ടെസ്റ്റ് വിശകലനം",
          durations[1],
          "revision"
        ),

        getTopicTask(
          GROUP_ONE[
            learningDay %
              GROUP_ONE.length
          ],
          durations[2],
          phase.id
        ),

        getTopicTask(
          GROUP_TWO[
            learningDay %
              GROUP_TWO.length
          ],
          durations[3],
          phase.id
        ),

        createTask(
          "current-affairs",
          "പ്രധാന ആനുകാലിക വിഷയങ്ങൾ",
          durations[4],
          "revision"
        )
      );

      learningDay++;
    }

    // ====================================
    // REGULAR STUDY DAYS
    // ====================================

    else {
      const subjectOne =
        GROUP_ONE[
          learningDay %
            GROUP_ONE.length
        ];

      const subjectTwo =
        GROUP_TWO[
          learningDay %
            GROUP_TWO.length
        ];

      const subjectThree =
        GROUP_THREE[
          learningDay %
            GROUP_THREE.length
        ];

      const subjectFour =
        GROUP_FOUR[
          learningDay %
            GROUP_FOUR.length
        ];

      tasks.push(
        getTopicTask(
          subjectOne,
          durations[0],
          phase.id
        ),

        getTopicTask(
          subjectTwo,
          durations[1],
          phase.id
        ),

        getTopicTask(
          subjectThree,
          durations[2],
          phase.id
        ),

        getTopicTask(
          subjectFour,
          durations[3],
          phase.id
        ),

        createTask(
          "revision",
          "മുൻപ് പഠിച്ച വിഷയങ്ങളുടെ ആവർത്തനം",
          durations[4],
          "revision"
        ),

        createTask(
          "current-affairs",
          "ഇന്നത്തെ പ്രധാന വാർത്തകൾ",
          durations[5],
          "study"
        )
      );

      learningDay++;
    }

    // ====================================
    // VALIDATE TASK ALLOCATION
    // ====================================

    if (
      tasks.length !==
      durations.length
    ) {
      throw new Error(
        `Invalid task allocation for day ${day}`
      );
    }

    // ====================================
    // VALIDATE TASK DURATIONS
    // ====================================

    const hasInvalidDuration =
      tasks.some(
        (task) =>
          !Number.isInteger(
            task.duration
          ) ||
          task.duration < 1
      );

    if (hasInvalidDuration) {
      throw new Error(
        `Invalid task duration for day ${day}`
      );
    }

    // ====================================
    // VALIDATE DAILY STUDY TIME
    // ====================================

    const totalMinutes =
      tasks.reduce(
        (total, task) =>
          total + task.duration,
        0
      );

    if (
      totalMinutes !== dailyMinutes
    ) {
      throw new Error(
        `Invalid duration for day ${day}. Expected ${dailyMinutes}, received ${totalMinutes}`
      );
    }

    // ====================================
    // CREATE DAILY STUDY PLAN
    // ====================================

    plans.push({
      day,

      date,

      phase: phase.id,

      title,

      description,

      targetMinutes: dailyMinutes,

      tasks,

      status: "pending",

      completedAt: null,

      notes: "",
    });
  }

  // ======================================
  // VALIDATE COMPLETE MISSION
  // ======================================

  if (
    plans.length !== totalDays
  ) {
    throw new Error(
      "Generated mission duration mismatch"
    );
  }

  const totalMissionMinutes =
    plans.reduce(
      (total, plan) =>
        total + plan.targetMinutes,
      0
    );

  const expectedMissionMinutes =
    totalDays * dailyMinutes;

  if (
    totalMissionMinutes !==
    expectedMissionMinutes
  ) {
    throw new Error(
      "Generated mission study time mismatch"
    );
  }

  // ======================================
  // VALIDATE GENERATED PHASE COVERAGE
  // ======================================

  for (const phase of phases) {
    const expectedDays =
      phase.endDay -
      phase.startDay +
      1;

    const phasePlans =
      plans.filter(
        (plan) =>
          plan.phase === phase.id
      );

    if (
      phasePlans.length !==
      expectedDays
    ) {
      throw new Error(
        `Generated duration mismatch for phase ${phase.id}`
      );
    }

    const hasInvalidPhaseDay =
      phasePlans.some(
        (plan) =>
          plan.day < phase.startDay ||
          plan.day > phase.endDay
      );

    if (hasInvalidPhaseDay) {
      throw new Error(
        `Invalid day range for phase ${phase.id}`
      );
    }
  }

  // ======================================
  // RETURN GENERATED PLANS
  // ======================================

  return plans;
};
