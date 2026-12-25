import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { Post } from "@/models/Post";
import { commentSchema } from "@/lib/validation";
export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in to comment" }, { status: 401 });
  try {
    const { postId, ...data } = await req.json();
    if (!isValidObjectId(postId))
      return NextResponse.json({ error: "Invalid post" }, { status: 400 });
    const input = commentSchema.parse(data);
    await connectDB();
    const post = await Post.findById(postId).select("_id");
    if (!post) return NextResponse.json({ error: "Post no longer exists" }, { status: 404 });
    if (input.parentId) {
      if (!isValidObjectId(input.parentId))
        return NextResponse.json({ error: "Invalid reply target" }, { status: 400 });
      const parent = await Comment.findOne({ _id: input.parentId, postId });
      if (!parent)
        return NextResponse.json({ error: "Reply target no longer exists" }, { status: 404 });
    }
    const comment = await Comment.create({ ...input, postId, authorId: userId });
    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });
    return NextResponse.json({ comment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid comment" }, { status: 400 });
  }
}
