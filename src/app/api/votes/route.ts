import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { Vote } from "@/models/Vote";
import { Post } from "@/models/Post";
export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in to vote" }, { status: 401 });
  try {
    const { postId, value } = await req.json();
    if (!isValidObjectId(postId) || ![1, -1].includes(value))
      return NextResponse.json({ error: "Invalid vote" }, { status: 400 });
    await connectDB();
    const old = await Vote.findOne({ userId, postId });
    let delta = 0;
    if (old?.value === value) {
      await old.deleteOne();
      delta = -value;
    } else if (old) {
      delta = value - old.value;
      old.value = value;
      await old.save();
    } else {
      await Vote.create({ userId, postId, value });
      delta = value;
    }
    const post = await Post.findByIdAndUpdate(postId, { $inc: { score: delta } }, { new: true });
    if (!post) return NextResponse.json({ error: "Post no longer exists" }, { status: 404 });
    return NextResponse.json({ score: post.score, vote: old?.value === value ? 0 : value });
  } catch {
    return NextResponse.json({ error: "Could not update vote" }, { status: 500 });
  }
}
