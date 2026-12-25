import { Schema, model, models } from "mongoose";
const CommentSchema = new Schema(
  {
    postId: { type: Schema.Types.ObjectId, required: true, index: true },
    authorId: { type: String, required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, default: null },
    content: { type: String, required: true, maxlength: 5000 },
  },
  { timestamps: true },
);
export const Comment = models.Comment || model("Comment", CommentSchema);
