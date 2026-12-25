import Link from "next/link";
import { Plus } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { User } from "@/models/User";
import { PostCard } from "@/components/post-card";
import { ForumNav } from "./_components/forum-nav";
type FeedPost = {
  _id: string;
  title: string;
  content: string;
  authorId: string;
  flairs?: string[];
  createdAt: string;
  score: number;
  commentCount: number;
  images?: { url: string }[];
};
export default async function Forum({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; page?: string }>;
}) {
  const { sort = "latest", page = "1" } = await searchParams;
  await connectDB();
  const order = sort === "latest" ? "-createdAt" : "-score -createdAt";
  const [docs, total] = await Promise.all([
    Post.find()
      .sort(order)
      .skip((Number(page) - 1) * 10)
      .limit(10)
      .lean(),
    Post.countDocuments(),
  ]);
  const posts = JSON.parse(JSON.stringify(docs)) as FeedPost[];
  const users = await User.find({ clerkId: { $in: posts.map((post) => post.authorId) } }).lean();
  const names = new Map(users.map((user) => [user.clerkId, user.username]));
  return (
    <>
      <ForumNav />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <section className="rounded-2xl border border-indigo-400/15 bg-gradient-to-br from-indigo-500/15 to-zinc-900 p-6 sm:p-8">
          <p className="text-sm font-medium text-indigo-300">Kommunity’s first discussion</p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Suggest Name and Logo for Community
              </h1>
              <p className="mt-2 max-w-2xl text-zinc-400">
                Share your ideas, suggest creative names, and submit logo concepts for our
                community.
              </p>
              <p className="mt-4 text-sm text-zinc-500">
                {total} {total === 1 ? "post" : "posts"}
              </p>
            </div>
            <Link
              href="/forum/create"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-sm font-semibold hover:bg-indigo-400"
            >
              <Plus size={18} /> Create New Post
            </Link>
          </div>
        </section>
        <div className="mt-7 grid gap-7 lg:grid-cols-[1fr_260px]">
          <section>
            <nav className="mb-4 flex gap-2">
              {["latest", "popular", "top"].map((x) => (
                <Link
                  key={x}
                  href={`/forum?sort=${x}`}
                  className={`rounded-lg px-3 py-2 text-sm capitalize ${sort === x ? "bg-zinc-800 text-white" : "text-zinc-500 hover:text-white"}`}
                >
                  {x}
                </Link>
              ))}
            </nav>
            <div className="space-y-3">
              {posts.length ? (
                posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={{ ...post, authorName: names.get(post.authorId) }}
                  />
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-white/15 p-12 text-center text-zinc-500">
                  No discussions yet. Be the first to start one.
                </div>
              )}
            </div>
          </section>
          <aside className="hidden rounded-xl border border-white/10 bg-zinc-900/50 p-5 text-sm leading-6 text-zinc-400 lg:block">
            <h2 className="font-semibold text-zinc-200">About Kommunity</h2>
            <p className="mt-3">
              A single place for naming ideas, logo concepts, and thoughtful conversation.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}
