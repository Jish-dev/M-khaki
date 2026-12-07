import type {
  SourceType,
  LessonSource,
  AdminTopicDetails,
} from "./topic";

export type LessonTab =
  | "lesson"
  | "notes"
  | "points"
  | "facts"
  | "sources";

export interface LessonFormData {
  content: string;
  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];
  sources: LessonSource[];
  sourceType: SourceType;
}

export type LessonSaveStatus =
  | "idle"
  | "saving"
  | "saved"
  | "error";

export interface LessonSaveResponse {
  success: boolean;
  message?: string;
  data: {
    _id: string;
    content: string;
    shortNotes: string[];
    keyPoints: string[];
    importantFacts: string[];
    sources: LessonSource[];
    sourceType: SourceType;
    status: AdminTopicDetails["status"];
    verificationStatus:
      AdminTopicDetails["verificationStatus"];
    updatedAt: string;
  };
}

export const createEmptyLesson =
  (): LessonFormData => ({
    content: "",
    shortNotes: [],
    keyPoints: [],
    importantFacts: [],
    sources: [],
    sourceType: "manual",
  });

export const createLessonForm = (
  topic: AdminTopicDetails
): LessonFormData => ({
  content: topic.content || "",

  shortNotes: [...(topic.shortNotes || [])],

  keyPoints: [...(topic.keyPoints || [])],

  importantFacts: [
    ...(topic.importantFacts || []),
  ],

  sources: (topic.sources || []).map(
    (source) => ({
      title: source.title || "",
      url: source.url || "",
      page: source.page,
    })
  ),

  sourceType: topic.sourceType || "manual",
});