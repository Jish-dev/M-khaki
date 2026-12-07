// ========================================
// COMMON TYPES
// ========================================

export type LearningStatus =
  | "not-started"
  | "in-progress"
  | "completed";

export type Difficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export type SubjectPriority =
  | "low"
  | "medium"
  | "high";

export type TopicStatus =
  | "draft"
  | "published";

export type VerificationStatus =
  | "pending"
  | "verified"
  | "rejected";

// ========================================
// SUBJECT
// ========================================

export interface SubjectReference {
  _id: string;
  name: string;
  nameMl: string;
  slug: string;
  icon: string;
  color: string;
}

export interface Subject extends SubjectReference {
  description: string;
  priority: SubjectPriority;
  order: number;
  isActive: boolean;
  totalTopics: number;
  publishedTopics: number;
  pendingTopics: number;
}

// ========================================
// TOPIC
// ========================================

export interface Topic {
  _id: string;
  subject: string | SubjectReference;

  title: string;
  titleMl: string;
  slug: string;

  difficulty: Difficulty;
  estimatedMinutes: number;
  examTypes: string[];

  status: TopicStatus;
  verificationStatus: VerificationStatus;

  order: number;
  isAvailable: boolean;
}

// ========================================
// TOPIC DETAILS
// ========================================

export interface TopicNavigation {
  _id: string;
  title: string;
  titleMl: string;
  slug: string;
}

export interface TopicDetails extends Topic {
  description?: string;
  content?: string;
  shortNotes?: string[];
  keyPoints?: string[];
  importantFacts?: string[];

  sources?: {
    title: string;
    url?: string;
    page?: number;
  }[];

  navigation?: {
    previousTopic: TopicNavigation | null;
    nextTopic: TopicNavigation | null;
  };
}

// ========================================
// LEARNING PROGRESS
// ========================================

export interface LearningProgress {
  _id?: string;

  learnerKey: string;

  topic: string;
  subject: string;

  status: LearningStatus;

  readingProgress: number;

  isBookmarked: boolean;
  bookmarkedAt: string | null;

  startedAt: string | null;
  lastStudiedAt: string | null;
  completedAt: string | null;

  createdAt?: string;
  updatedAt?: string;
}

export type LearningRecord = Omit<
  LearningProgress,
  "topic" | "subject"
> & {
  topic: Topic;
  subject: SubjectReference;
};

// ========================================
// LEARNING STATISTICS
// ========================================

export interface LearningStatistics {
  totalTopics: number;
  publishedTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  bookmarkedTopics: number;
  notStartedTopics: number;
}

export interface LearningOverview
  extends LearningStatistics {
  totalSubjects: number;
  overallPercentage: number;
}

export interface SubjectLearningProgress
  extends SubjectReference,
    LearningStatistics {
  priority: SubjectPriority;
  percentage: number;
}

// ========================================
// SUBJECT LEARNING DETAILS
// ========================================

export interface TopicWithProgress extends Topic {
  learningProgress: {
    status: LearningStatus;
    readingProgress: number;
    isBookmarked: boolean;
    lastStudiedAt: string | null;
    completedAt: string | null;
  };
}

export interface SubjectProgressDetails {
  subject: SubjectReference;

  overview: LearningStatistics & {
    percentage: number;
  };

  topics: TopicWithProgress[];
}

// ========================================
// API RESPONSES
// ========================================

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ListResponse<T>
  extends ApiResponse<T[]> {
  count: number;
}

export interface LearningOverviewData {
  overview: LearningOverview;
  subjects: SubjectLearningProgress[];
}

export type LearningOverviewResponse =
  ApiResponse<LearningOverviewData>;

export type SubjectsResponse =
  ListResponse<Subject>;

export type TopicsResponse =
  ListResponse<Topic>;

export type LearningRecordsResponse =
  ListResponse<LearningRecord>;

export type ContinueLearningResponse =
  ApiResponse<LearningRecord | null>;

export type TopicProgressResponse =
  ApiResponse<LearningProgress>;

export type LearningActionResponse =
  ApiResponse<LearningProgress | null>;

export type SubjectProgressResponse =
  ApiResponse<SubjectProgressDetails>;