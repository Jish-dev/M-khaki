import mongoose, {
  Schema,
  type Types,
} from "mongoose";

export const AUDIT_CATEGORIES = [
  "authentication",
  "account",
  "content",
  "source",
  "import",
  "ai",
  "settings",
  "data",
  "student",
  "audit",
] as const;

export type AuditCategory =
  (typeof AUDIT_CATEGORIES)[number];

export type AuditStatus =
  | "success"
  | "failed";

export interface IAuditLog {
  actorId: Types.ObjectId | null;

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

  createdAt: Date;
}

const auditLogSchema =
  new Schema<IAuditLog>(
    {
      actorId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
        immutable: true,
      },

      actorRole: {
        type: String,
        enum: [
          "admin",
          "student",
          "unknown",
          "system",
        ],
        required: true,
        immutable: true,
      },

      action: {
        type: String,
        required: true,
        maxlength: 100,
        immutable: true,
      },

      category: {
        type: String,
        enum: AUDIT_CATEGORIES,
        required: true,
        immutable: true,
      },

      description: {
        type: String,
        required: true,
        maxlength: 300,
        immutable: true,
      },

      resourceType: {
        type: String,
        default: "",
        maxlength: 100,
        immutable: true,
      },

      resourceId: {
        type: String,
        default: null,
        maxlength: 100,
        immutable: true,
      },

      status: {
        type: String,
        enum: ["success", "failed"],
        required: true,
        immutable: true,
      },

      method: {
        type: String,
        required: true,
        maxlength: 10,
        immutable: true,
      },

      statusCode: {
        type: Number,
        required: true,
        min: 100,
        max: 599,
        immutable: true,
      },

      durationMs: {
        type: Number,
        required: true,
        min: 0,
        immutable: true,
      },

      createdAt: {
        type: Date,
        default: Date.now,
        immutable: true,
      },
    },
    {
      collection: "auditlogs",
      versionKey: false,
      strict: "throw",
    }
  );

// ========================================
// INDEXES
// ========================================

auditLogSchema.index({
  createdAt: -1,
  _id: -1,
});

auditLogSchema.index({
  category: 1,
  createdAt: -1,
});

auditLogSchema.index({
  status: 1,
  createdAt: -1,
});

auditLogSchema.index({
  actorId: 1,
  createdAt: -1,
});

export default mongoose.model<IAuditLog>(
  "AuditLog",
  auditLogSchema
);