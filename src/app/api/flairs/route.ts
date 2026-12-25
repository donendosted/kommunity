import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectDB } from "@/lib/db";
import { Flair } from "@/models/Flair";
import { isAdministrator } from "@/lib/admin";
export async function GET() {
  await connectDB();
  return NextResponse.json({ flairs: await Flair.find().sort({ name: 1 }).lean() });
}
export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId || !(await isAdministrator()))
    return NextResponse.json({ error: "Administrator access required" }, { status: 403 });
  const name = String((await req.json()).name || "").trim();
  if (!name || name.length > 40)
    return NextResponse.json({ error: "Flair must be 1–40 characters" }, { status: 400 });
  await connectDB();
  try {
    return NextResponse.json({ flair: await Flair.create({ name }) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "That flair already exists" }, { status: 409 });
  }
}
