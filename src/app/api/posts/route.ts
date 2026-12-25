import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { postSchema } from "@/lib/validation";
export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const sort = req.nextUrl.searchParams.get("sort") || "latest";
    const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") || 1));
    const order =
      sort === "popular" ? "-score -createdAt" : sort === "top" ? "-score" : "-createdAt";
    const [posts, total] = await Promise.all([
      Post.find()
        .sort(order)
        .skip((page - 1) * 10)
        .limit(10)
        .lean(),
      Post.countDocuments(),
    ]);
    return NextResponse.json({ posts, total, hasMore: page * 10 < total });
  } catch {
    return NextResponse.json({ error: "Could not load posts" }, { status: 500 });
  }
}
export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Sign in to publish" }, { status: 401 });
  try {
    const data = postSchema.parse(await req.json());
    await connectDB();
    const post = await Post.create({ ...data, authorId: userId });
    return NextResponse.json({ post }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not create post" },
      { status: 400 },
    );
  }
}
