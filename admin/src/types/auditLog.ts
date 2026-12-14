export type AuditCategory =
  | "authentication"
  | "account"
  | "content"
  | "source"
  | "import"
  | "ai"
  | "settings"
  | "data"
  | "student"
  | "audit";

export type AuditStatus =
  | "success"
  | "failed";

export interface AuditLog {
  _id: string;

  actorId: string | null;

  actorRole:
    | "admin"
    | "student"
    | "unknown"
    | "system";

  action: string;

  category: AuditCategory;

  description: string;

  resourceType: string;

  resourceId: string | null;

  status: AuditStatus;

  method: string;

  statusCode: number;

  durationMs: number;

  createdAt: string;
}

export interface AuditOverview {
  total: number;

  today: number;

  successful: number;

  failed: number;

  checkedAt: string;
}

export interface AuditFilters {
  search: string;

  category: AuditCategory | "";

  status: AuditStatus | "";

  from: string;

  to: string;

  page: number;

  limit: number;
}

export interface AuditPagination {
  page: number;

  limit: number;

  total: number;

  totalPages: number;
}

export interface AuditLogsResponse {
  logs: AuditLog[];

  pagination: AuditPagination;
}