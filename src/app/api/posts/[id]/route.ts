import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { isAdministrator } from "@/lib/admin";
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const { id } = await params;
  await connectDB();
  const post = await Post.findById(id);
  if (!post) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (post.authorId !== userId && !(await isAdministrator()))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await post.deleteOne();
  return NextResponse.json({ ok: true });
}
