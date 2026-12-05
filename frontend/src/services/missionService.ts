import api from "./api";

import type {
  MissionListResponse,
  TodayPlanResponse,
  PlanResponse,
  ProgressResponse,
} from "../types/mission";

// ========================================
// GET ALL STUDY PLANS
// ========================================

export const getMissionPlans = async (
  phase?: number
): Promise<MissionListResponse> => {
  const response =
    await api.get<MissionListResponse>(
      "/mission",
      {
        params: phase ? { phase } : {},
      }
    );

  return response.data;
};

// ========================================
// GET TODAY'S PLAN
// ========================================

export const getTodayPlan =
  async (): Promise<TodayPlanResponse> => {
    const response =
      await api.get<TodayPlanResponse>(
        "/mission/today"
      );

    return response.data;
  };

// ========================================
// GET SPECIFIC DAY
// ========================================

export const getDayPlan = async (
  day: number
): Promise<PlanResponse> => {
  const response =
    await api.get<PlanResponse>(
      `/mission/${day}`
    );

  return response.data;
};

// ========================================
// GET OVERALL PROGRESS
// ========================================

export const getMissionProgress =
  async (): Promise<ProgressResponse> => {
    const response =
      await api.get<ProgressResponse>(
        "/mission/progress"
      );

    return response.data;
  };

// ========================================
// COMPLETE / UNDO TASK
// ========================================

export const updateTaskStatus = async (
  day: number,
  taskId: string,
  completed: boolean
): Promise<PlanResponse> => {
  const response =
    await api.patch<PlanResponse>(
      `/mission/${day}/task/${taskId}`,
      {
        completed,
      }
    );

  return response.data;
};

// ========================================
// SAVE STUDY NOTES
// ========================================

export const updateStudyNotes = async (
  day: number,
  notes: string
): Promise<PlanResponse> => {
  const response =
    await api.patch<PlanResponse>(
      `/mission/${day}/notes`,
      {
        notes,
      }
    );

  return response.data;
};