import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  STUDY_TOPICS,
} from "../data/studyTopics.js";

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

export const generateStudyPlans =
  (): GeneratedPlan[] => {
    const plans: GeneratedPlan[] = [];

    const topicCounters: Record<
      string,
      number
    > = {};

    let learningDay = 0;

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

    const getTopicTask = (
      subject: string,
      duration: number,
      phase: number
    ): StudyTask => {
      const topics = STUDY_TOPICS[subject];

      if (!topics?.length) {
        throw new Error(
          `Topics missing for ${subject}`
        );
      }

      const index =
        topicCounters[subject] ?? 0;

      const topic =
        topics[index % topics.length];

      topicCounters[subject] = index + 1;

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

    for (
      let day = 1;
      day <= STUDY_CONFIG.totalDays;
      day++
    ) {
      // UTC date storage
      const date = new Date(
        `${STUDY_CONFIG.startDate}T00:00:00.000Z`
      );

      date.setUTCDate(
        date.getUTCDate() + day - 1
      );

      const phase =
        STUDY_CONFIG.phases.find(
          (item) =>
            day >= item.startDay &&
            day <= item.endDay
        );

      if (!phase) {
        throw new Error(
          `Invalid phase for day ${day}`
        );
      }

      const isMockDay =
        day % 7 === 0;

      const tasks: StudyTask[] = [];

      let title = `Day ${day}`;

      let description: string = phase.nameMl;

      // ====================================
      // WEEKLY MOCK TEST
      // ====================================

      if (isMockDay) {
        title = `Weekly Mock ${day / 7}`;

        description =
          "ആഴ്ചയിലെ പഠന വിലയിരുത്തലും ആവർത്തനവും";

        tasks.push(
          createTask(
            "mock-test",
            "ആഴ്ചയിലെ പഠനവിഷയങ്ങളുടെ മോക്ക് ടെസ്റ്റ്",
            90,
            "mock"
          ),

          createTask(
            "revision",
            "തെറ്റിയ ചോദ്യങ്ങളുടെ വിശകലനം",
            60,
            "revision"
          ),

          createTask(
            "revision",
            "ബുദ്ധിമുട്ടുള്ള വിഷയങ്ങളുടെ ആവർത്തനം",
            60,
            "revision"
          ),

          createTask(
            "current-affairs",
            "ആഴ്ചയിലെ പ്രധാന വാർത്തകൾ",
            30,
            "revision"
          )
        );
      }

      // ====================================
      // FINAL PHASE
      // ====================================

      else if (phase.id === 5) {
        title = `Final Mission — Day ${day}`;

        description =
          "അന്തിമ പരീക്ഷാ പരിശീലനം";

        tasks.push(
          createTask(
            "mock-test",
            "സമ്പൂർണ്ണ പരീക്ഷാ പരിശീലനം",
            90,
            "mock"
          ),

          createTask(
            "revision",
            "മോക്ക് ടെസ്റ്റ് വിശകലനം",
            60,
            "revision"
          ),

          getTopicTask(
            GROUP_ONE[
              learningDay % GROUP_ONE.length
            ],
            30,
            phase.id
          ),

          getTopicTask(
            GROUP_TWO[
              learningDay % GROUP_TWO.length
            ],
            30,
            phase.id
          ),

          createTask(
            "current-affairs",
            "പ്രധാന ആനുകാലിക വിഷയങ്ങൾ",
            30,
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
            learningDay % GROUP_ONE.length
          ];

        const subjectTwo =
          GROUP_TWO[
            learningDay % GROUP_TWO.length
          ];

        const subjectThree =
          GROUP_THREE[
            learningDay % GROUP_THREE.length
          ];

        const subjectFour =
          GROUP_FOUR[
            learningDay % GROUP_FOUR.length
          ];

        tasks.push(
          getTopicTask(
            subjectOne,
            60,
            phase.id
          ),

          getTopicTask(
            subjectTwo,
            60,
            phase.id
          ),

          getTopicTask(
            subjectThree,
            45,
            phase.id
          ),

          getTopicTask(
            subjectFour,
            45,
            phase.id
          ),

          createTask(
            "revision",
            "മുൻപ് പഠിച്ച വിഷയങ്ങളുടെ ആവർത്തനം",
            15,
            "revision"
          ),

          createTask(
            "current-affairs",
            "ഇന്നത്തെ പ്രധാന വാർത്തകൾ",
            15,
            "study"
          )
        );

        learningDay++;
      }

      // ====================================
      // VALIDATE DAILY STUDY TIME
      // ====================================

      const totalMinutes = tasks.reduce(
        (total, task) =>
          total + task.duration,
        0
      );

      if (
        totalMinutes !==
        STUDY_CONFIG.dailyMinutes
      ) {
        throw new Error(
          `Invalid duration for day ${day}`
        );
      }

      plans.push({
        day,
        date,
        phase: phase.id,
        title,
        description,
        targetMinutes: totalMinutes,
        tasks,
        status: "pending",
        completedAt: null,
        notes: "",
      });
    }

    return plans;
  };