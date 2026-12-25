import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { isAdministrator } from "@/lib/admin";
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const { id } = await params;
  await connectDB();
  const comment = await Comment.findById(id);
  if (!comment || (comment.authorId !== userId && !(await isAdministrator())))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  comment.content = (await req.json()).content;
  await comment.save();
  return NextResponse.json({ comment });
}
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  const { id } = await params;
  await connectDB();
  const comment = await Comment.findById(id);
  if (!comment || (comment.authorId !== userId && !(await isAdministrator())))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  await comment.deleteOne();
  return NextResponse.json({ ok: true });
}
