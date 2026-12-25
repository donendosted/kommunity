import { auth, currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  await connectDB();
  return NextResponse.json({ user: await User.findOne({ clerkId: userId }).lean() });
}
export async function PATCH(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const username = String((await req.json()).username || "")
    .trim()
    .toLowerCase();
  if (!/^[a-z0-9_]{3,24}$/.test(username))
    return NextResponse.json(
      { error: "Use 3–24 lowercase letters, numbers, or underscores" },
      { status: 400 },
    );
  await connectDB();
  const clerk = await currentUser();
  try {
    const user = await User.findOneAndUpdate(
      { clerkId: userId },
      { username, avatar: clerk?.imageUrl },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "That username is already taken" }, { status: 409 });
  }
}
