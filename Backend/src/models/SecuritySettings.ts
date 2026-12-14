
import mongoose, {
  Schema,
  type Types,
} from "mongoose";

export interface ISecuritySettings {
  key: "security";
  sessionHours: number;
  maxLoginAttempts: number;
  loginWindowMinutes: number;
  minimumPasswordLength: number;
  version: number;
  updatedBy: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const securitySettingsSchema =
  new Schema<ISecuritySettings>(
    {
      key: {
        type: String,
        enum: ["security"],
        default: "security",
        required: true,
        unique: true,
        immutable: true,
      },

      sessionHours: {
        type: Number,
        default: 168,
        min: 1,
        max: 720,
        required: true,
        validate: Number.isInteger,
      },

      maxLoginAttempts: {
        type: Number,
        default: 10,
        min: 3,
        max: 20,
        required: true,
        validate: Number.isInteger,
      },

      loginWindowMinutes: {
        type: Number,
        default: 15,
        min: 5,
        max: 60,
        required: true,
        validate: Number.isInteger,
      },

      minimumPasswordLength: {
        type: Number,
        default: 12,
        min: 12,
        max: 64,
        required: true,
        validate: Number.isInteger,
      },

      version: {
        type: Number,
        default: 1,
        min: 1,
        max: Number.MAX_SAFE_INTEGER,
        required: true,
        validate: Number.isSafeInteger,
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
      collection: "securitysettings",
    }
  );

export default mongoose.model<ISecuritySettings>(
  "SecuritySettings",
  securitySettingsSchema
);
