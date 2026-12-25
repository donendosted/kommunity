import { Schema, model, models } from "mongoose";
const FlairSchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 40 },
    color: { type: String, default: "indigo" },
  },
  { timestamps: true },
);
export const Flair = models.Flair || model("Flair", FlairSchema);
