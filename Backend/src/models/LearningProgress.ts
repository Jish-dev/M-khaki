import mongoose, { Schema } from "mongoose";

// ========================================
// LEARNING PROGRESS SCHEMA
// ========================================

const learningProgressSchema = new Schema(
  {
    learnerKey: {
      type: String,
      required: true,
      default: "local-student",
      index: true,
    },

    topic: {
      type: Schema.Types.ObjectId,
      ref: "Topic",
      required: true,
      index: true,
    },

    subject: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: [
        "not-started",
        "in-progress",
        "completed",
      ],
      default: "not-started",
    },

    readingProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    isBookmarked: {
      type: Boolean,
      default: false,
    },

    bookmarkedAt: {
      type: Date,
      default: null,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    lastStudiedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

// ========================================
// INDEXES
// ========================================

learningProgressSchema.index(
  {
    learnerKey: 1,
    topic: 1,
  },
  {
    unique: true,
  }
);

learningProgressSchema.index({
  learnerKey: 1,
  subject: 1,
});

learningProgressSchema.index({
  learnerKey: 1,
  lastStudiedAt: -1,
});

learningProgressSchema.index({
  learnerKey: 1,
  isBookmarked: 1,
  bookmarkedAt: -1,
});

// ========================================
// MODEL
// ========================================

const LearningProgress = mongoose.model(
  "LearningProgress",
  learningProgressSchema
);

export default LearningProgress;