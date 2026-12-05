export type TaskType =
  | "study"
  | "revision"
  | "mcq"
  | "mock";

export type PlanStatus =
  | "pending"
  | "in-progress"
  | "completed";

export interface StudyTask {
  _id: string;
  subject: string;
  topic: string;
  duration: number;
  type: TaskType;
  completed: boolean;
  completedAt: string | null;
}

export interface DayProgress {
  day: number;
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  percentage: number;
  targetMinutes: number;
  remainingMinutes: number;
  completedHours: number;
  isCompleted: boolean;
  status: PlanStatus;
}

export interface StudyPlan {
  _id: string;
  day: number;
  date: string;
  phase: number;
  title: string;
  description: string;
  targetMinutes: number;
  tasks: StudyTask[];
  status: PlanStatus;
  completedAt: string | null;
  notes: string;
  progress: DayProgress;
}

export interface MissionCalendar {
  today: string;
  startDate: string;
  endDate: string;
  missionDay: number;
  currentDay: number;
  totalDays: number;
  elapsedDays: number;
  remainingDays: number;
  daysUntilStart: number;
  hasStarted: boolean;
  hasEnded: boolean;
  status: "upcoming" | "active" | "ended";
}

export interface MissionOverview {
  totalDays: number;
  completedDays: number;
  inProgressDays: number;
  pendingDays: number;
  remainingDays: number;
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  totalHours: number;
  completedHours: number;
  remainingHours: number;
  overallPercentage: number;
  dayCompletionPercentage: number;
  currentStreak: number;
  longestStreak: number;
}

export interface PhaseProgress {
  phase: number;
  name: string;
  nameMl: string;
  startDay: number;
  endDay: number;
  totalDays: number;
  completedDays: number;
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  percentage: number;
}

export interface SubjectProgress {
  subject: string;
  totalTasks: number;
  completedTasks: number;
  totalMinutes: number;
  completedMinutes: number;
  percentage: number;
  totalHours: number;
  completedHours: number;
}

export interface MissionProgress {
  calendar: MissionCalendar;
  overview: MissionOverview;
  today: DayProgress | null;
  subjects: SubjectProgress[];
  phases: PhaseProgress[];
  mocks: {
    totalMocks: number;
    completedMocks: number;
    remainingMocks: number;
    percentage: number;
    weeklyMocks: {
      total: number;
      completed: number;
    };
  };
  dailyProgress: DayProgress[];
}

export interface MissionListResponse {
  success: boolean;
  count: number;
  calendar: MissionCalendar;
  data: StudyPlan[];
}

export interface TodayPlanResponse {
  success: boolean;
  calendar: MissionCalendar;
  isPreview: boolean;
  data: StudyPlan;
}

export interface PlanResponse {
  success: boolean;
  message?: string;
  data: StudyPlan;
}

export interface ProgressResponse {
  success: boolean;
  data: MissionProgress;
}