import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { VoteButtons } from "@/components/vote-buttons";
export function PostCard({
  post,
}: {
  post: {
    _id: string;
    title: string;
    content: string;
    authorId: string;
    authorName?: string;
    flairs?: string[];
    createdAt: string;
    score: number;
    commentCount: number;
    images?: { url: string }[];
  };
}) {
  const text = post.content.replace(/<[^>]*>/g, " ").trim();
  return (
    <article className="rounded-xl border border-white/10 bg-zinc-900/50 p-4 transition hover:border-white/20 sm:p-5">
      <div className="flex gap-3">
        <VoteButtons postId={post._id} initialScore={post.score} />
        <div className="min-w-0 flex-1">
          <div className="mb-2 text-xs text-zinc-500">
            Posted by{" "}
            <Link href={`/profile/${post.authorId}`} className="hover:text-indigo-300">
              u/{post.authorName || "member"}
            </Link>{" "}
            · {new Date(post.createdAt).toLocaleDateString()}
          </div>
          <Link href={`/forum/post/${post._id}`}>
            <h2 className="text-lg font-semibold text-zinc-100 hover:text-indigo-300">
              {post.title}
            </h2>
          </Link>
          {post.flairs?.length ? (
            <div className="mt-2 flex flex-wrap gap-1">
              {post.flairs.map((flair) => (
                <span
                  key={flair}
                  className="rounded-full bg-indigo-400/10 px-2 py-0.5 text-xs text-indigo-300"
                >
                  {flair}
                </span>
              ))}
            </div>
          ) : null}
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-400">{text}</p>
          {post.images?.[0] && (
            <img
              src={post.images[0].url}
              alt="Post attachment"
              className="mt-4 max-h-72 w-full rounded-lg object-cover"
            />
          )}
          <Link
            href={`/forum/post/${post._id}`}
            className="mt-4 inline-flex items-center gap-1 text-sm text-zinc-400 hover:text-white"
          >
            <MessageSquare size={15} />
            {post.commentCount} comments
          </Link>
        </div>
      </div>
    </article>
  );
}
