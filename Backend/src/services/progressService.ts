import StudyPlan from "../models/StudyPlan.js";

import {
  STUDY_CONFIG,
} from "../config/studyConfig.js";

import {
  getMissionCalendar,
} from "../utils/missionDate.js";

// ========================================
// TYPES
// ========================================

export interface ProgressTask {
  subject: string;
  topic: string;
  duration: number;
  type: string;
  completed: boolean;
}

export interface ProgressPlan {
  day: number;
  phase: number;
  targetMinutes: number;
  tasks: ProgressTask[];
}

interface ProgressSummary {
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  percentage: number;
}

// ========================================
// HELPERS
// ========================================

export const calculatePercentage = (
  completed: number,
  total: number
): number => {
  if (total <= 0) return 0;

  return Math.round(
    (completed / total) * 100
  );
};

export const minutesToHours = (
  minutes: number
): number => {
  return Number(
    (minutes / 60).toFixed(2)
  );
};

// ========================================
// TASK PROGRESS
// ========================================

export const calculateTaskProgress = (
  tasks: ProgressTask[]
): ProgressSummary => {
  const completedTasks = tasks.filter(
    (task) => task.completed
  );

  const totalMinutes = tasks.reduce(
    (sum, task) => sum + task.duration,
    0
  );

  const completedMinutes =
    completedTasks.reduce(
      (sum, task) =>
        sum + task.duration,
      0
    );

  return {
    totalTasks: tasks.length,

    completedTasks: completedTasks.length,

    totalMinutes,

    completedMinutes,

    percentage: calculatePercentage(
      completedMinutes,
      totalMinutes
    ),
  };
};

// ========================================
// DAILY PROGRESS
// ========================================

export const calculateDayProgress = (
  plan: ProgressPlan
) => {
  const progress =
    calculateTaskProgress(plan.tasks);

  const isCompleted =
    progress.totalTasks > 0 &&
    progress.completedTasks ===
      progress.totalTasks;

  const status = isCompleted
    ? "completed"
    : progress.completedTasks > 0
      ? "in-progress"
      : "pending";

  return {
    ...progress,

    day: plan.day,

    targetMinutes: plan.targetMinutes,

    remainingMinutes: Math.max(
      progress.totalMinutes -
        progress.completedMinutes,
      0
    ),

    completedHours: minutesToHours(
      progress.completedMinutes
    ),

    isCompleted,

    status,
  };
};

// ========================================
// STUDY STREAK
// ========================================

const calculateStreaks = (
  plans: ProgressPlan[],
  missionDay: number
) => {
  const completedDays = new Set(
    plans
      .filter(
        (plan) =>
          plan.day <= missionDay &&
          calculateDayProgress(plan)
            .isCompleted
      )
      .map((plan) => plan.day)
  );

  let longestStreak = 0;

  let runningStreak = 0;

  for (
    let day = 1;
    day <= STUDY_CONFIG.totalDays;
    day++
  ) {
    if (completedDays.has(day)) {
      runningStreak++;

      longestStreak = Math.max(
        longestStreak,
        runningStreak
      );
    } else {
      runningStreak = 0;
    }
  }

  let currentStreak = 0;

  let checkDay = Math.min(
    missionDay,
    STUDY_CONFIG.totalDays
  );

  // Today is not finished yet.
  // Preserve yesterday's streak.
  if (
    missionDay <= STUDY_CONFIG.totalDays &&
    !completedDays.has(checkDay)
  ) {
    checkDay--;
  }

  while (
    checkDay >= 1 &&
    completedDays.has(checkDay)
  ) {
    currentStreak++;
    checkDay--;
  }

  return {
    currentStreak,
    longestStreak,
  };
};

// ========================================
// SUBJECT-WISE PROGRESS
// ========================================

const calculateSubjectProgress = (
  plans: ProgressPlan[]
) => {
  const subjects = new Map<
    string,
    ProgressTask[]
  >();

  for (const plan of plans) {
    for (const task of plan.tasks) {
      const existing =
        subjects.get(task.subject) ?? [];

      existing.push(task);

      subjects.set(
        task.subject,
        existing
      );
    }
  }

  return Array.from(
    subjects.entries()
  )
    .map(([subject, tasks]) => {
      const progress =
        calculateTaskProgress(tasks);

      return {
        subject,

        ...progress,

        totalHours: minutesToHours(
          progress.totalMinutes
        ),

        completedHours: minutesToHours(
          progress.completedMinutes
        ),
      };
    })
    .sort(
      (a, b) =>
        b.totalMinutes - a.totalMinutes
    );
};

// ========================================
// PHASE-WISE PROGRESS
// ========================================

const calculatePhaseProgress = (
  plans: ProgressPlan[]
) => {
  return STUDY_CONFIG.phases.map(
    (phase) => {
      const phasePlans = plans.filter(
        (plan) => plan.phase === phase.id
      );

      const tasks = phasePlans.flatMap(
        (plan) => plan.tasks
      );

      const completedDays =
        phasePlans.filter(
          (plan) =>
            calculateDayProgress(plan)
              .isCompleted
        ).length;

      const progress =
        calculateTaskProgress(tasks);

      return {
        phase: phase.id,

        name: phase.name,

        nameMl: phase.nameMl,

        startDay: phase.startDay,

        endDay: phase.endDay,

        totalDays: phasePlans.length,

        completedDays,

        ...progress,
      };
    }
  );
};

// ========================================
// MOCK TEST PROGRESS
// ========================================

const calculateMockProgress = (
  plans: ProgressPlan[]
) => {
  const mockTasks = plans
    .flatMap((plan) => plan.tasks)
    .filter(
      (task) => task.type === "mock"
    );

  const completedMocks =
    mockTasks.filter(
      (task) => task.completed
    ).length;

  const weeklyMockTasks = plans
    .filter((plan) => plan.day % 7 === 0)
    .flatMap((plan) => plan.tasks)
    .filter(
      (task) => task.type === "mock"
    );

  const completedWeeklyMocks =
    weeklyMockTasks.filter(
      (task) => task.completed
    ).length;

  return {
    totalMocks: mockTasks.length,

    completedMocks,

    remainingMocks:
      mockTasks.length - completedMocks,

    percentage: calculatePercentage(
      completedMocks,
      mockTasks.length
    ),

    weeklyMocks: {
      total: weeklyMockTasks.length,

      completed: completedWeeklyMocks,
    },
  };
};

// ========================================
// OVERALL MISSION PROGRESS
// ========================================

export const getOverallProgress =
  async () => {
    const plans = await StudyPlan.find()
      .select(
        "day phase targetMinutes tasks"
      )
      .sort({ day: 1 })
      .lean();

    const calendar =
      getMissionCalendar();

    const allTasks = plans.flatMap(
      (plan) => plan.tasks
    );

    const progress =
      calculateTaskProgress(allTasks);

    const dailyProgress = plans.map(
      calculateDayProgress
    );

    const completedDays =
      dailyProgress.filter(
        (day) => day.isCompleted
      ).length;

    const inProgressDays =
      dailyProgress.filter(
        (day) =>
          day.status === "in-progress"
      ).length;

    const pendingDays =
      dailyProgress.filter(
        (day) =>
          day.status === "pending"
      ).length;

    const todayPlan = plans.find(
      (plan) =>
        plan.day === calendar.currentDay
    );

    const streaks = calculateStreaks(
      plans,
      calendar.missionDay
    );

    return {
      calendar,

      overview: {
        totalDays: plans.length,

        completedDays,

        inProgressDays,

        pendingDays,

        remainingDays:
          plans.length - completedDays,

        totalTasks: progress.totalTasks,

        completedTasks:
          progress.completedTasks,

        totalMinutes:
          progress.totalMinutes,

        completedMinutes:
          progress.completedMinutes,

        totalHours: minutesToHours(
          progress.totalMinutes
        ),

        completedHours: minutesToHours(
          progress.completedMinutes
        ),

        remainingHours: minutesToHours(
          Math.max(
            progress.totalMinutes -
              progress.completedMinutes,
            0
          )
        ),

        overallPercentage:
          progress.percentage,

        dayCompletionPercentage:
          calculatePercentage(
            completedDays,
            plans.length
          ),

        ...streaks,
      },

      today:
        calendar.hasStarted &&
        !calendar.hasEnded &&
        todayPlan
          ? calculateDayProgress(
              todayPlan
            )
          : null,

      subjects:
        calculateSubjectProgress(plans),

      phases:
        calculatePhaseProgress(plans),

      mocks:
        calculateMockProgress(plans),

      dailyProgress,
    };
  };