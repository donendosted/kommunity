import { Schema, model, models } from "mongoose";
const VoteSchema = new Schema(
  {
    userId: { type: String, required: true },
    postId: { type: Schema.Types.ObjectId, required: true },
    value: { type: Number, enum: [-1, 1], required: true },
  },
  { timestamps: true },
);
VoteSchema.index({ userId: 1, postId: 1 }, { unique: true });
export const Vote = models.Vote || model("Vote", VoteSchema);
