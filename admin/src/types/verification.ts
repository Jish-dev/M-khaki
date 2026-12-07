import type {
  StudioTopicDetails,
  VerificationStatus,
} from "./lessonStudio";

export type ReviewAction =
  | "verify"
  | "reject"
  | "reset"
  | "publish"
  | "unpublish";

export type ReviewTab =
  | "lesson"
  | "notes"
  | "points"
  | "facts"
  | "sources";

export interface ReviewChecklistItem {
  id: string;
  title: string;
  description: string;
}

export interface ReviewActionResponse {
  success: boolean;
  message: string;
  data: StudioTopicDetails;
}

export interface VerificationPayload {
  verificationStatus: VerificationStatus;
}

export const REVIEW_CHECKLIST: ReviewChecklistItem[] = [
  {
    id: "syllabus",
    title: "Syllabus Relevance",
    description:
      "The lesson is relevant to the CPO / APB examination syllabus.",
  },
  {
    id: "accuracy",
    title: "Factual Accuracy",
    description:
      "Dates, names, events, definitions and facts have been checked.",
  },
  {
    id: "language",
    title: "Language Quality",
    description:
      "Malayalam explanations are clear and suitable for beginners.",
  },
  {
    id: "notes",
    title: "Revision Materials",
    description:
      "Short notes, key points and important facts have been reviewed.",
  },
  {
    id: "sources",
    title: "Source Verification",
    description:
      "References have been inspected and support the lesson content.",
  },
  {
    id: "exam",
    title: "Exam Readiness",
    description:
      "The lesson is suitable for student learning and PSC preparation.",
  },
];