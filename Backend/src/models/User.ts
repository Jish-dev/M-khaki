import mongoose, {
  Schema,
  type Document,
} from "mongoose";

import bcrypt from "bcryptjs";

export type UserRole = "student" | "admin";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  profileImage: string;
  isActive: boolean;
  tokenVersion: number;
  passwordChangedAt?: Date;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;

  comparePassword(
    candidatePassword: string
  ): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
      required: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Invalid token version.",
      },
    },

    passwordChangedAt: {
      type: Date,
    },

    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// PASSWORD HASHING
// ========================================

userSchema.pre("save", async function () {
  if (!this.isModified("password")) {
    return;
  }

  if (
    Buffer.byteLength(this.password, "utf8") > 72
  ) {
    throw new Error(
      "Password exceeds the maximum supported length."
    );
  }

  const salt = await bcrypt.genSalt(12);

  this.password = await bcrypt.hash(
    this.password,
    salt
  );
});

// ========================================
// PASSWORD VERIFICATION
// ========================================

userSchema.methods.comparePassword =
  async function (
    candidatePassword: string
  ): Promise<boolean> {
    return bcrypt.compare(
      candidatePassword,
      this.password
    );
  };

// ========================================
// REMOVE SENSITIVE DATA
// ========================================

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    Reflect.deleteProperty(ret, "password");
    Reflect.deleteProperty(ret, "tokenVersion");
    Reflect.deleteProperty(ret, "__v");

    return ret;
  },
});

const User = mongoose.model<IUser>(
  "User",
  userSchema
);

export default User;