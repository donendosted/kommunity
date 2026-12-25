import { Schema, model, models } from "mongoose";
const UserSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    avatar: String,
  },
  { timestamps: true },
);
export const User = models.User || model("User", UserSchema);
