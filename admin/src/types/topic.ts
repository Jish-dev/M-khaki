import type { Subject } from "./subject";

export type Difficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export type ExamType = "CPO" | "APB";

export type TopicStatus =
  | "draft"
  | "published";

export type VerificationStatus =
  | "pending"
  | "verified"
  | "rejected";

export type SourceType =
  | "manual"
  | "ai-generated"
  | "official"
  | "reference";

export type TopicSubject = Pick<
  Subject,
  "_id" | "name" | "nameMl" | "slug" |
  "icon" | "color" | "priority" | "isActive"
>;

export interface AdminTopic {
  _id: string;
  subject: TopicSubject | null;

  title: string;
  titleMl: string;
  slug: string;
  description: string;

  difficulty: Difficulty;
  estimatedMinutes: number;
  examTypes: ExamType[];

  sourceType: SourceType;
  verificationStatus: VerificationStatus;
  status: TopicStatus;

  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface LessonSource {
  title: string;
  url?: string;
  page?: number;
}

export interface AdminTopicDetails
  extends AdminTopic {
  content: string;
  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];
  sources: LessonSource[];
}

export interface TopicFormData {
  subject: string;
  title: string;
  titleMl: string;
  slug: string;
  description: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  examTypes: ExamType[];
  order: number;
}

export type UpdateTopicPayload = Partial<
  Omit<TopicFormData, "subject" | "slug">
>;

export interface TopicFilters {
  search: string;
  subject: string;
  difficulty: "all" | Difficulty;
  examType: "all" | ExamType;
  status: "all" | TopicStatus;
  verificationStatus:
    | "all"
    | VerificationStatus;
}

export interface TopicPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TopicListResponse {
  success: boolean;
  count: number;
  pagination: TopicPagination;
  data: AdminTopic[];
}

export interface TopicResponse {
  success: boolean;
  message?: string;
  data: AdminTopicDetails;
}

export const DEFAULT_TOPIC_FILTERS: TopicFilters = {
  search: "",
  subject: "",
  difficulty: "all",
  examType: "all",
  status: "all",
  verificationStatus: "all",
};