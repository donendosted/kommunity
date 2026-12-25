import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Flair } from "@/models/Flair";
import { isAdministrator } from "@/lib/admin";
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  if (!userId || !(await isAdministrator()))
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  await connectDB();
  await Flair.findByIdAndDelete((await params).id);
  return NextResponse.json({ ok: true });
}
