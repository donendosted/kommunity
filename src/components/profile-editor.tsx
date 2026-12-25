"use client";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
export function ProfileEditor({
  profileId,
  initialName,
}: {
  profileId: string;
  initialName: string;
}) {
  const { user } = useUser();
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  if (user?.id !== profileId) return null;
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name }),
      });
      const d = await r.json();
      if (!r.ok) return toast.error(d.error);
      toast.success("Username updated");
    } catch {
      toast.error("Could not update username");
    } finally {
      setSaving(false);
    }
  }
  return (
    <form onSubmit={save} className="mt-5 flex max-w-sm gap-2">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Username"
        className="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-indigo-400"
      />
      <button
        disabled={saving}
        className="rounded-lg bg-indigo-500 px-3 py-2 text-sm disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
