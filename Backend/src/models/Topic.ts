import mongoose, { Schema } from "mongoose";

const topicSchema = new Schema(
  {
    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    titleMl: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    content: {
      type: String,
      default: "",
    },

    shortNotes: {
      type: [String],
      default: [],
    },

    keyPoints: {
      type: [String],
      default: [],
    },

    importantFacts: {
      type: [String],
      default: [],
    },

    difficulty: {
      type: String,
      enum: [
        "beginner",
        "intermediate",
        "advanced",
      ],
      default: "beginner",
    },

    estimatedMinutes: {
      type: Number,
      default: 30,
      min: 1,
    },

    examTypes: {
      type: [String],
      enum: ["CPO", "APB"],
      default: ["CPO", "APB"],
    },

    sourceType: {
      type: String,
      enum: [
        "manual",
        "ai-generated",
        "official",
        "reference",
      ],
      default: "manual",
    },

    sources: {
      type: [
        {
          title: String,
          url: String,
          page: Number,
        },
      ],
      default: [],
    },

    verificationStatus: {
      type: String,
      enum: [
        "pending",
        "verified",
        "rejected",
      ],
      default: "pending",
    },

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

topicSchema.index(
  { subject: 1, slug: 1 },
  { unique: true }
);

export default mongoose.model(
  "Topic",
  topicSchema
);