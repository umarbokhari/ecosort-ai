import mongoose from "mongoose";

/**
 * User Mongoose Model
 * Stores account credentials (bcrypt hash only — NEVER plain text)
 * and user preferences such as English ("en") or Urdu ("ur").
 */
const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      // `select: false` prevents passwordHash from being returned in queries
      // unless explicitly requested with `.select("+passwordHash")`.
      select: false,
    },
    preferredLanguage: {
      type: String,
      enum: ["en", "ur"],
      default: "en",
    },
  },
  {
    timestamps: true, // Automatically manages createdAt and updatedAt
  }
);

// Prevent Mongoose "Cannot overwrite model once compiled" errors in dev/serverless
const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
