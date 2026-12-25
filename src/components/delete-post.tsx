"use client";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
export function DeletePost({ postId, authorId }: { postId: string; authorId: string }) {
  const { user } = useUser();
  const router = useRouter();
  if (user?.id !== authorId) return null;
  async function remove() {
    if (!confirm("Delete this post permanently?")) return;
    const r = await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    if (!r.ok) return toast.error("Could not delete post");
    toast.success("Post deleted");
    router.push("/forum");
    router.refresh();
  }
  return (
    <button onClick={remove} className="mt-4 text-sm text-rose-300 hover:text-rose-200">
      Delete post
    </button>
  );
}
