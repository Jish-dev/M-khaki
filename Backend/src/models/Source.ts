
import mongoose, {
  Schema,
  type Document,
  type Types,
} from "mongoose";

// ========================================
// SOURCE TYPES
// ========================================

export const SOURCE_TYPES = [
  "scert",
  "ncert",
  "psc-official",
  "government",
  "reference-book",
  "current-affairs",
  "other",
] as const;

export const SOURCE_LANGUAGES = [
  "ml",
  "en",
  "mixed",
] as const;

export const SOURCE_VERIFICATION_STATUSES = [
  "pending",
  "verified",
  "rejected",
] as const;

export const SOURCE_STATUSES = [
  "active",
  "archived",
] as const;

export type SourceType =
  (typeof SOURCE_TYPES)[number];

export type SourceLanguage =
  (typeof SOURCE_LANGUAGES)[number];

export type SourceVerificationStatus =
  (typeof SOURCE_VERIFICATION_STATUSES)[number];

export type SourceStatus =
  (typeof SOURCE_STATUSES)[number];

// ========================================
// INTERFACE
// ========================================

export interface ISource extends Document {
  title: string;
  titleMl: string;

  sourceType: SourceType;
  language: SourceLanguage;

  subject: Types.ObjectId | null;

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

  verificationStatus: SourceVerificationStatus;
  verificationNotes: string;

  verifiedBy: Types.ObjectId | null;
  verifiedAt: Date | null;

  status: SourceStatus;

  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// SCHEMA
// ========================================

const sourceSchema = new Schema<ISource>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    titleMl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    sourceType: {
      type: String,
      enum: SOURCE_TYPES,
      required: true,
    },

    language: {
      type: String,
      enum: SOURCE_LANGUAGES,
      default: "ml",
    },

    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      default: null,
      index: true,
    },

    author: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },

    publisher: {
      type: String,
      trim: true,
      default: "",
      maxlength: 200,
    },

    edition: {
      type: String,
      trim: true,
      default: "",
      maxlength: 100,
    },

    publicationYear: {
      type: Number,
      default: null,
      min: 1000,
      max: 2100,
    },

    url: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    pageFrom: {
      type: Number,
      default: null,
      min: 1,
    },

    pageTo: {
      type: Number,
      default: null,
      min: 1,
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 5000,
    },

    excerpt: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 50000,
      select: false,
    },

    tags: {
      type: [String],
      default: [],
    },

    verificationStatus: {
      type: String,
      enum: SOURCE_VERIFICATION_STATUSES,
      default: "pending",
      index: true,
    },

    verificationNotes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },

    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    verifiedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: SOURCE_STATUSES,
      default: "active",
      index: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },

  {
    timestamps: true,
  }
);

// ========================================
// INDEXES
// ========================================

sourceSchema.index({
  status: 1,
  verificationStatus: 1,
  subject: 1,
});

sourceSchema.index({
  sourceType: 1,
  status: 1,
});

sourceSchema.index({
  updatedAt: -1,
});

sourceSchema.index({
  tags: 1,
});

export default mongoose.model<ISource>(
  "Source",
  sourceSchema
);
