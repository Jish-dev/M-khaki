export type AIDifficulty =
  | "beginner"
  | "intermediate"
  | "advanced";

export type AILessonLength =
  | "short"
  | "standard"
  | "detailed";

export interface AIReference {
  title: string;
  url?: string;
  page?: number;
  excerpt: string;
}

export interface AIGenerationRequest {
  topicId: string;
  difficulty: AIDifficulty;
  lessonLength: AILessonLength;
  questionCount: number;
  instructions: string;
  references: AIReference[];
}

export interface AIModelQuestion {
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

export interface AIGeneratedContent {
  content: string;
  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];
  modelQuestions: AIModelQuestion[];
  sourceIds: string[];
  reviewWarnings: string[];
}

export interface AITopicContext {
  title: string;
  titleMl: string;
  subject: string;
  subjectMl: string;
  examTypes: string[];
}