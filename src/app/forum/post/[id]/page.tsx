/* eslint-disable @typescript-eslint/no-explicit-any */
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Post } from "@/models/Post";
import { Comment } from "@/models/Comment";
import { User } from "@/models/User";
import { ForumHeader } from "@/components/forum-header";
import { VoteButtons } from "@/components/vote-buttons";
import { Comments } from "@/components/comments";
import { DeletePost } from "@/components/delete-post";
export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await connectDB();
  const post = await Post.findById(id).lean();
  if (!post) notFound();
  const comments = await Comment.find({ postId: id }).sort({ createdAt: 1 }).lean();
  const users = await User.find({
    clerkId: { $in: [post.authorId, ...comments.map((comment) => comment.authorId)] },
  }).lean();
  const authors = Object.fromEntries(users.map((user) => [user.clerkId, user.username]));
  const p = JSON.parse(JSON.stringify(post));
  const cs = JSON.parse(JSON.stringify(comments));
  return (
    <>
      <ForumHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <article className="rounded-xl border border-white/10 bg-zinc-900/50 p-5 sm:p-7">
          <div className="flex gap-3">
            <VoteButtons postId={p._id} initialScore={p.score} />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-zinc-500">
                Posted by{" "}
                <a href={`/profile/${p.authorId}`} className="hover:text-indigo-300">
                  u/{authors[p.authorId] || "member"}
                </a>{" "}
                · {new Date(p.createdAt).toLocaleString()}
              </p>
              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{p.title}</h1>
              {p.flairs?.length ? (
                <div className="mt-3 flex flex-wrap gap-1">
                  {p.flairs.map((flair: string) => (
                    <span
                      key={flair}
                      className="rounded-full bg-indigo-400/10 px-2 py-1 text-xs text-indigo-300"
                    >
                      {flair}
                    </span>
                  ))}
                </div>
              ) : null}
              <div
                className="prose-content mt-5 leading-7 text-zinc-300"
                dangerouslySetInnerHTML={{ __html: p.content }}
              />
              {p.images?.length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {p.images.map((im: any) => (
                    <img key={im.publicId} src={im.url} alt="Post image" className="rounded-lg" />
                  ))}
                </div>
              )}
              <DeletePost postId={p._id} authorId={p.authorId} />
            </div>
          </div>
        </article>
        <Comments postId={p._id} initial={cs} authors={authors} />
      </main>
    </>
  );
}
