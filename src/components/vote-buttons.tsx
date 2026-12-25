"use client";
import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";
import { toast } from "sonner";
export function VoteButtons({ postId, initialScore }: { postId: string; initialScore: number }) {
  const [score, setScore] = useState(initialScore);
  const [selection, setSelection] = useState(0);
  const [busy, setBusy] = useState(false);
  const { isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  async function vote(value: number) {
    if (!isSignedIn) return openSignIn();
    if (busy) return;
    setBusy(true);
    try {
      const r = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, value }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) toast.error(data.error || "Could not update your vote");
      else {
        setScore(data.score);
        setSelection(data.vote);
      }
    } catch {
      toast.error("Network error. Your vote was not saved.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="flex items-center gap-1 text-zinc-400">
      <button
        disabled={busy}
        aria-label="Upvote"
        onClick={() => vote(1)}
        className={`rounded p-1 hover:bg-zinc-800 disabled:opacity-50 ${selection === 1 ? "text-emerald-400" : "hover:text-emerald-400"}`}
      >
        <ArrowBigUp size={19} />
      </button>
      <span aria-live="polite" className="min-w-5 text-center text-sm font-semibold text-zinc-200">
        {score}
      </span>
      <button
        disabled={busy}
        aria-label="Downvote"
        onClick={() => vote(-1)}
        className={`rounded p-1 hover:bg-zinc-800 disabled:opacity-50 ${selection === -1 ? "text-rose-400" : "hover:text-rose-400"}`}
      >
        <ArrowBigDown size={19} />
      </button>
    </div>
  );
}
