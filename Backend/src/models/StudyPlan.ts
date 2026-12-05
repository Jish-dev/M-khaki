import mongoose, { Schema } from "mongoose";

const studyTaskSchema = new Schema({
  subject: {
    type: String,
    required: true,
  },

  topic: {
    type: String,
    required: true,
  },

  duration: {
    type: Number,
    required: true,
    min: 1,
  },

  type: {
    type: String,
    enum: ["study", "revision", "mcq", "mock"],
    default: "study",
  },

  completed: {
    type: Boolean,
    default: false,
  },

  completedAt: {
    type: Date,
    default: null,
  },
});

const studyPlanSchema = new Schema(
  {
    day: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      max: 150,
    },

    date: {
      type: Date,
      required: true,
    },

    phase: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    targetMinutes: {
      type: Number,
      default: 240,
    },

    tasks: {
      type: [studyTaskSchema],
      default: [],
    },

    status: {
      type: String,
      enum: [
        "pending",
        "in-progress",
        "completed",
      ],
      default: "pending",
    },

    completedAt: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "StudyPlan",
  studyPlanSchema
);