import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
export async function POST() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const clerk = await currentUser();
  await connectDB();
  const user = await User.findOneAndUpdate(
    { clerkId: userId },
    { username: clerk?.username || clerk?.firstName || "member", avatar: clerk?.imageUrl },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  return NextResponse.json({ user });
}
