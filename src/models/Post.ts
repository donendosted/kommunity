import { Schema, model, models } from "mongoose";
const ImageSchema = new Schema({ url: String, publicId: String }, { _id: false });
const PostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 180 },
    content: { type: String, required: true },
    authorId: { type: String, required: true, index: true },
    images: [ImageSchema],
    flairs: { type: [String], enum: ["Name", "Logo", "Name and Logo", "Feedback"], default: [] },
    score: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
PostSchema.index({ createdAt: -1 });
PostSchema.index({ score: -1, createdAt: -1 });
export const Post = models.Post || model("Post", PostSchema);
