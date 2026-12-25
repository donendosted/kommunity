"use client";
import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { toast } from "sonner";
type Comment = {
  _id: string;
  content: string;
  authorId: string;
  parentId?: string;
  createdAt: string;
};
export function Comments({
  postId,
  initial,
  authors = {},
}: {
  postId: string;
  initial: Comment[];
  authors?: Record<string, string>;
}) {
  const [comments, setComments] = useState(initial);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { isSignedIn, user } = useUser();
  const { openSignIn } = useClerk();
  async function add(parentId?: string) {
    if (!isSignedIn) return openSignIn();
    const content = parentId
      ? (document.getElementById(`reply-${parentId}`) as HTMLTextAreaElement)?.value
      : text;
    if (!content?.trim()) return toast.error("Write a comment first");
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, content, parentId }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) return toast.error(d.error || "Could not publish comment");
      setComments((c) => [...c, d.comment]);
      setText("");
      setReply(null);
    } catch {
      toast.error("Network error. Your comment was not saved.");
    } finally {
      setBusy(false);
    }
  }
  async function remove(id: string) {
    if (!confirm("Delete this comment?")) return;
    const r = await fetch(`/api/comments/${id}`, { method: "DELETE" });
    if (!r.ok) return toast.error("Could not delete comment");
    setComments((cs) => cs.filter((c) => c._id !== id && c.parentId !== id));
  }
  function tree(parentId?: string, depth = 0) {
    return comments
      .filter((c) => (c.parentId || undefined) === parentId)
      .map((c) => (
        <div
          key={c._id}
          className="mt-4 border-l border-zinc-700/80 pl-3"
          style={{ marginLeft: Math.min(depth, 3) * 18 }}
        >
          <div className="rounded-lg border border-white/10 bg-zinc-900/50 p-3">
            <p className="text-xs text-zinc-500">
              Commented by{" "}
              <a href={`/profile/${c.authorId}`} className="hover:text-indigo-300">
                u/{authors[c.authorId] || "member"}
              </a>{" "}
              · {new Date(c.createdAt).toLocaleDateString()}
            </p>
            <p className="mt-2 text-sm whitespace-pre-wrap text-zinc-200">{c.content}</p>
            <div className="mt-2 flex gap-3">
              {depth < 3 && (
                <button
                  onClick={() =>
                    isSignedIn ? setReply(reply === c._id ? null : c._id) : openSignIn()
                  }
                  className="text-xs text-indigo-300"
                >
                  Reply
                </button>
              )}
              {user?.id === c.authorId && (
                <button onClick={() => remove(c._id)} className="text-xs text-rose-300">
                  Delete
                </button>
              )}
            </div>
            {reply === c._id && (
              <div className="mt-2 flex gap-2">
                <textarea
                  id={`reply-${c._id}`}
                  className="min-h-16 flex-1 rounded bg-zinc-950 p-2 text-sm"
                />
                <button
                  disabled={busy}
                  onClick={() => add(c._id)}
                  className="rounded bg-indigo-500 px-3 text-xs disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            )}
          </div>
          {tree(c._id, depth + 1)}
        </div>
      ));
  }
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Comments ({comments.length})</h2>
      <div className="mt-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Join the discussion…"
          className="min-h-24 w-full rounded-lg border border-white/10 bg-zinc-900 p-3 text-sm outline-none focus:border-indigo-400"
        />
        <button
          disabled={busy}
          onClick={() => add()}
          className="mt-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {busy ? "Posting…" : "Comment"}
        </button>
      </div>
      <div className="mt-5">
        {comments.length ? (
          tree()
        ) : (
          <p className="rounded-lg border border-dashed border-white/10 p-6 text-sm text-zinc-500">
            No comments yet. Start the conversation.
          </p>
        )}
      </div>
    </section>
  );
}
