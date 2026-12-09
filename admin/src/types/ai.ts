import type {
  LessonFormData,
} from "./lesson";

export interface AIReference {
  title: string;
  url?: string;
  page?: number;
  excerpt: string;
}

export interface AIGenerationRequest {
  topicId: string;
  sourceIds?: string[];
  difficulty:
  | "beginner"
  | "intermediate"
  | "advanced";

  lessonLength:
  | "short"
  | "standard"
  | "detailed";

  questionCount: number;
  instructions: string;
  references: AIReference[];
}
export interface AIResolvedSource {
  sourceId: string;
  title: string;
  updatedAt: string;
  isTruncated: boolean;
}

export interface AIReferenceSummary {
  librarySources: number;
  manualReferences: number;
  totalReferences: number;
}

export interface AIQuestion {
  question: string;

  options: [
    string,
    string,
    string,
    string
  ];

  correctAnswer: number;
  explanation: string;
  sourceIds: string[];
}

export interface AIStatus {
  configured: boolean;
  provider: string;
  model: string | null;
}

export interface GeneratedLesson {
  topicId: string;
  topicTitle: string;
  topicUpdatedAt: string;

  resolvedSources?: AIResolvedSource[];
  referenceSummary?: AIReferenceSummary;
  
  content: string;
  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];

  modelQuestions: AIQuestion[];
  sourceIds: string[];
  reviewWarnings: string[];

  sources: LessonFormData["sources"];

  sourceType: "ai-generated";
  status: "draft";
  verificationStatus: "pending";

  metadata: {
    provider: string;
    model: string;
    generatedAt: string;
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

export interface AIResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}