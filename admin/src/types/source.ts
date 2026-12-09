
export const SOURCE_TYPES = [
  "scert",
  "ncert",
  "psc-official",
  "government",
  "reference-book",
  "current-affairs",
  "other",
] as const;

export type SourceType =
  (typeof SOURCE_TYPES)[number];

export type SourceLanguage =
  | "ml"
  | "en"
  | "mixed";

export type SourceVerificationStatus =
  | "pending"
  | "verified"
  | "rejected";

export type SourceStatus =
  | "active"
  | "archived";

// ========================================
// LABELS
// ========================================

export const SOURCE_TYPE_LABELS: Record<
  SourceType,
  string
> = {
  scert: "SCERT Textbook",
  ncert: "NCERT Textbook",
  "psc-official": "PSC Official Material",
  government: "Government Publication",
  "reference-book": "Reference Book",
  "current-affairs": "Current Affairs",
  other: "Other Reference",
};

export const SOURCE_LANGUAGE_LABELS: Record<
  SourceLanguage,
  string
> = {
  ml: "Malayalam",
  en: "English",
  mixed: "Malayalam & English",
};

// ========================================
// SUBJECT
// ========================================

export interface SourceSubject {
  _id: string;
  name: string;
  nameMl: string;
  slug: string;
  icon?: string;
  color?: string;
  isActive: boolean;
}

// ========================================
// SOURCE
// ========================================

export interface LibrarySource {
  _id: string;

  title: string;
  titleMl: string;

  sourceType: SourceType;
  language: SourceLanguage;

  subject: SourceSubject | null;

  author: string;
  publisher: string;
  edition: string;
  publicationYear: number | null;

  url: string;

  pageFrom: number | null;
  pageTo: number | null;

  description: string;
  tags: string[];

  verificationStatus: SourceVerificationStatus;
  verificationNotes: string;
  verifiedAt: string | null;

  status: SourceStatus;

  createdAt: string;
  updatedAt: string;
}

export interface SourceDetails
  extends LibrarySource {
  excerpt: string;

  verifiedBy: string | null;
  createdBy: string;
  updatedBy: string;
}

// ========================================
// FORM
// ========================================

export interface SourceFormData {
  title: string;
  titleMl: string;

  sourceType: SourceType;
  language: SourceLanguage;

  subject: string | null;

  author: string;
  publisher: string;
  edition: string;

  publicationYear: number | null;

  url: string;
  pageFrom: number | null;
  pageTo: number | null;

  description: string;
  excerpt: string;

  tags: string[];
}

export function createEmptySource(): SourceFormData {
  return {
    title: "",
    titleMl: "",
    sourceType: "scert",
    language: "ml",
    subject: null,
    author: "",
    publisher: "",
    edition: "",
    publicationYear: null,
    url: "",
    pageFrom: null,
    pageTo: null,
    description: "",
    excerpt: "",
    tags: [],
  };
}

export function createSourceForm(
  source: SourceDetails
): SourceFormData {
  return {
    title: source.title,
    titleMl: source.titleMl || "",
    sourceType: source.sourceType,
    language: source.language,
    subject: source.subject?._id || null,
    author: source.author || "",
    publisher: source.publisher || "",
    edition: source.edition || "",
    publicationYear: source.publicationYear ?? null,
    url: source.url || "",
    pageFrom: source.pageFrom ?? null,
    pageTo: source.pageTo ?? null,
    description: source.description || "",
    excerpt: source.excerpt || "",
    tags: source.tags || [],
  };
}

// ========================================
// OVERVIEW
// ========================================

export interface SourceOverview {
  totalSources: number;
  activeSources: number;
  archivedSources: number;
  verifiedSources: number;
  pendingSources: number;
  rejectedSources: number;
  verificationPercentage: number;
}

export interface SourceOverviewData {
  overview: SourceOverview;

  sourceTypes: {
    _id: SourceType;
    count: number;
  }[];

  recentSources: LibrarySource[];
}

// ========================================
// FILTERS
// ========================================

export interface SourceFilters {
  search: string;
  subject: string;

  sourceType: SourceType | "all";

  language: SourceLanguage | "all";

  verificationStatus:
    | SourceVerificationStatus
    | "all";

  status: SourceStatus | "all";

  page: number;
  limit: number;
}

export const DEFAULT_SOURCE_FILTERS: SourceFilters = {
  search: "",
  subject: "all",
  sourceType: "all",
  language: "all",
  verificationStatus: "all",
  status: "active",
  page: 1,
  limit: 12,
};

// ========================================
// RESPONSES
// ========================================

export interface SourcePagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface SourceResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface SourceListResponse {
  success: boolean;
  count: number;
  pagination: SourcePagination;
  data: LibrarySource[];
}

export interface SourceVerificationPayload {
  verificationStatus: SourceVerificationStatus;
  verificationNotes: string;
  confirmed: boolean;
}

export interface AISelectedReference {
  sourceId: string;
  title: string;
  url?: string;
  page?: number;
  excerpt: string;
  isTruncated: boolean;
}
