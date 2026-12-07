export type SubjectPriority =
  | "low"
  | "medium"
  | "high";

export type SubjectStatusFilter =
  | "all"
  | "active"
  | "inactive";

export type SubjectPriorityFilter =
  | "all"
  | SubjectPriority;

// ========================================
// SUBJECT DOCUMENT
// ========================================

export interface Subject {
  _id: string;

  name: string;
  nameMl: string;
  slug: string;

  description: string;

  icon: string;
  color: string;

  priority: SubjectPriority;

  order: number;
  isActive: boolean;

  createdAt: string;
  updatedAt: string;
}

// ========================================
// SUBJECT WITH STATISTICS
// ========================================

export interface AdminSubject extends Subject {
  totalTopics: number;
  publishedTopics: number;
  draftTopics: number;
  pendingTopics: number;
}

// ========================================
// SUBJECT FORM
// ========================================

export interface SubjectFormData {
  name: string;
  nameMl: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  priority: SubjectPriority;
  order: number;
  isActive: boolean;
}

export type UpdateSubjectPayload =
  Partial<SubjectFormData>;

// ========================================
// API RESPONSES
// ========================================

export interface SubjectListResponse {
  success: boolean;
  count: number;
  data: AdminSubject[];
}

export interface SubjectResponse {
  success: boolean;
  message?: string;
  data: Subject;
}

// ========================================
// SUBJECT OVERVIEW
// ========================================

export interface SubjectOverview {
  totalSubjects: number;
  activeSubjects: number;
  inactiveSubjects: number;
  totalTopics: number;
  publishedTopics: number;
  draftTopics: number;
  pendingTopics: number;
}