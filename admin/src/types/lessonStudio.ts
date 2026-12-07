export type LessonStatus =
  | "draft"
  | "published";

export type VerificationStatus =
  | "pending"
  | "verified"
  | "rejected";

export type LessonDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export interface StudioSubject {
  _id: string;
  name: string;
  nameMl: string;
  slug: string;
  icon: string;
  color: string;
  isActive: boolean;
}

export interface StudioSource {
  title: string;
  url?: string;
  page?: number;
}

export interface StudioTopic {
  _id: string;

  subject: StudioSubject | null;

  title: string;
  titleMl: string;
  slug: string;

  description?: string;

  difficulty: LessonDifficulty;

  estimatedMinutes: number;

  examTypes: ("CPO" | "APB")[];

  status: LessonStatus;

  verificationStatus: VerificationStatus;

  sourceType:
    | "manual"
    | "ai-generated"
    | "official"
    | "reference";

  order: number;

  createdAt: string;
  updatedAt: string;
}

export interface StudioTopicDetails
  extends StudioTopic {
  content?: string;

  shortNotes?: string[];

  keyPoints?: string[];

  importantFacts?: string[];

  sources?: StudioSource[];
}

export interface ContentCompletion {
  percentage: number;

  completedSections: number;

  totalSections: number;

  hasContent: boolean;

  hasShortNotes: boolean;

  hasKeyPoints: boolean;

  hasImportantFacts: boolean;

  hasSources: boolean;
}

export interface StudioLesson
  extends StudioTopic {
  completion: ContentCompletion | null;
}

export interface StudioOverview {
  totalTopics: number;

  draftTopics: number;

  publishedTopics: number;

  pendingVerification: number;

  verifiedTopics: number;

  rejectedTopics: number;

  publishingPercentage: number;
}

export interface StudioPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;

  hasNextPage: boolean;

  hasPreviousPage: boolean;
}

export interface StudioFilters {
  search: string;

  subject: string;

  status: "all" | LessonStatus;

  verificationStatus:
    | "all"
    | VerificationStatus;

  difficulty:
    | "all"
    | LessonDifficulty;

  page: number;

  limit: number;
}

export interface StudioTopicsResponse {
  success: boolean;

  count: number;

  pagination: StudioPagination;

  data: StudioTopic[];
}

export interface StudioOverviewResponse {
  success: boolean;

  data: {
    overview: StudioOverview;
  };
}

export interface StudioSubjectsResponse {
  success: boolean;

  count: number;

  data: StudioSubject[];
}

export interface StudioTopicResponse {
  success: boolean;

  data: StudioTopicDetails;
}