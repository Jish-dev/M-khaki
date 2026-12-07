export type TopicStatus =
  | "draft"
  | "published";

export type VerificationStatus =
  | "pending"
  | "verified"
  | "rejected";

export type Difficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export interface AdminSubjectSummary {
  _id: string;
  name: string;
  nameMl: string;
  slug: string;
  icon: string;
  color: string;
  priority: "low" | "medium" | "high";
  isActive: boolean;
}

export interface AdminTopicSummary {
  _id: string;

  subject: AdminSubjectSummary | null;

  title: string;
  titleMl: string;
  slug: string;
  description: string;

  difficulty: Difficulty;

  estimatedMinutes: number;

  examTypes: ("CPO" | "APB")[];

  sourceType:
    | "manual"
    | "ai-generated"
    | "official"
    | "reference";

  verificationStatus: VerificationStatus;

  status: TopicStatus;

  order: number;

  createdAt: string;
  updatedAt: string;
}

export interface AdminOverview {
  totalSubjects: number;
  activeSubjects: number;
  inactiveSubjects: number;

  totalTopics: number;
  draftTopics: number;
  publishedTopics: number;

  pendingVerification: number;
  verifiedTopics: number;
  rejectedTopics: number;

  aiGeneratedTopics: number;

  publishingPercentage: number;
}

export interface AdminDashboardData {
  overview: AdminOverview;
  recentTopics: AdminTopicSummary[];
}

export interface AdminDashboardResponse {
  success: boolean;
  data: AdminDashboardData;
}