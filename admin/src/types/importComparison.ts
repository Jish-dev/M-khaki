
export type ComparisonTab =
  | "lesson"
  | "notes"
  | "points"
  | "facts"
  | "sources";

export type ChangeType =
  | "added"
  | "removed"
  | "unchanged";

export interface ComparisonSource {
  title: string;
  url?: string;
  page?: number;
}

export interface ComparableLesson {
  content: string;
  shortNotes: string[];
  keyPoints: string[];
  importantFacts: string[];
  sources: ComparisonSource[];
  sourceType: string;
}

export interface ExistingLesson
  extends ComparableLesson {
  topicId: string;
  topicTitle: string;
  updatedAt: string;
  status: string;
  verificationStatus: string;
}

export interface DiffSegment {
  value: string;
  type: ChangeType;
  count: number;
}

export interface SectionComparison {
  existing: DiffSegment[];
  incoming: DiffSegment[];
  added: number;
  removed: number;
  unchanged: number;
  hasChanges: boolean;
}

export interface LessonComparison {
  existing: ExistingLesson;
  incoming: ComparableLesson;

  sections: Record<
    ComparisonTab,
    SectionComparison
  >;

  changedSections: number;
  sourceTypeChanged: boolean;
  hasChanges: boolean;
}

export interface ComparisonApproval {
  row: number;
  topicId: string;
  expectedUpdatedAt: string;
  approvedAt: string;
}

export const COMPARISON_TABS: {
  id: ComparisonTab;
  label: string;
}[] = [
  {
    id: "lesson",
    label: "Lesson",
  },
  {
    id: "notes",
    label: "Short Notes",
  },
  {
    id: "points",
    label: "Key Points",
  },
  {
    id: "facts",
    label: "Important Facts",
  },
  {
    id: "sources",
    label: "Sources",
  },
];
