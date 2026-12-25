/* eslint-disable @typescript-eslint/no-explicit-any */
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { ForumHeader } from "@/components/forum-header";
import { PostCard } from "@/components/post-card";
import { ProfileEditor } from "@/components/profile-editor";
export default async function Profile({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const [user, docs, comments] = await Promise.all([
    User.findOne({ clerkId: id }).lean(),
    Post.find({ authorId: id }).sort({ createdAt: -1 }).lean(),
    Comment.countDocuments({ authorId: id }),
  ]);
  const posts = JSON.parse(JSON.stringify(docs));
  const username = user?.username || "member";
  return (
    <>
      <ForumHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <section className="rounded-xl border border-white/10 bg-zinc-900/50 p-6">
          <div className="flex items-center gap-4">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={`${username}'s Clerk avatar`}
                className="h-14 w-14 rounded-full object-cover"
              />
            ) : (
              <div className="grid h-14 w-14 place-items-center rounded-full bg-indigo-500 text-xl font-bold">
                {username.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-xl font-bold">u/{username}</h1>
              <p className="text-sm text-zinc-500">
                Member since{" "}
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "recently"}
              </p>
            </div>
          </div>
          <ProfileEditor profileId={id} initialName={username} />
          <div className="mt-5 flex gap-8 text-sm">
            <span>
              <b>{posts.length}</b> <i className="text-zinc-500 not-italic">posts</i>
            </span>
            <span>
              <b>{comments}</b> <i className="text-zinc-500 not-italic">comments</i>
            </span>
          </div>
        </section>
        <h2 className="mt-8 text-lg font-bold">Posts</h2>
        <div className="mt-3 space-y-3">
          {posts.length ? (
            posts.map((post: any) => <PostCard key={post._id} post={post} />)
          ) : (
            <p className="text-zinc-500">No posts yet.</p>
          )}
        </div>
      </main>
    </>
  );
}
