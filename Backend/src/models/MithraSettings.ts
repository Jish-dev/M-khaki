
import mongoose, {
  Schema,
  type Types,
} from "mongoose";

export interface IMithraSettings {
  key: "mithra";
  enabled: boolean;
  provider: "gemini";
  model: string;
  timeout: number;
  maxOutputTokens: number;
  dailyStudentLimit: number;
  version: number;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const mithraSettingsSchema =
  new Schema<IMithraSettings>(
    {
      key: {
        type: String,
        enum: ["mithra"],
        default: "mithra",
        required: true,
        unique: true,
        immutable: true,
      },

      enabled: {
        type: Boolean,
        default: true,
        required: true,
      },

      provider: {
        type: String,
        enum: ["gemini"],
        default: "gemini",
        immutable: true,
        required: true,
      },

      model: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
        match: /^[a-zA-Z0-9._-]+$/,
      },

      timeout: {
        type: Number,
        default: 120000,
        min: 10000,
        max: 180000,
        validate: Number.isInteger,
        required: true,
      },

      maxOutputTokens: {
        type: Number,
        default: 16384,
        min: 2048,
        max: 32768,
        validate: Number.isInteger,
        required: true,
      },

      dailyStudentLimit: {
        type: Number,
        default: 20,
        min: 1,
        max: 500,
        validate: Number.isInteger,
        required: true,
      },

      version: {
        type: Number,
        default: 1,
        min: 1,
        max: Number.MAX_SAFE_INTEGER,
        validate: Number.isSafeInteger,
        required: true,
      },

      updatedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },

    {
      timestamps: true,
      versionKey: false,
      strict: "throw",
      collection: "mithrasettings",
    }
  );

export default mongoose.model<IMithraSettings>(
  "MithraSettings",
  mithraSettingsSchema
);
