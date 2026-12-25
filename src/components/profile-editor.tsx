"use client";
import { useState } from "react";
import { useClerk, useUser } from "@clerk/nextjs";
import { Pencil, X } from "lucide-react";
import { toast } from "sonner";
export function ProfileEditor({
  profileId,
  initialName,
}: {
  profileId: string;
  initialName: string;
}) {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const [open, setOpen] = useState(false);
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
      setOpen(false);
    } catch {
      toast.error("Could not update username");
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-zinc-800"
      >
        <Pencil size={15} /> Edit profile
      </button>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
          className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-zinc-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Edit profile</h2>
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-800"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={save} className="mt-5">
              <label className="text-sm font-medium">
                Kommunity username
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-indigo-400"
                />
                <span className="mt-2 block text-xs text-zinc-500">
                  3–24 lowercase letters, numbers, or underscores.
                </span>
              </label>
              <button
                disabled={saving}
                className="mt-5 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </form>
            <div className="mt-6 border-t border-white/10 pt-4">
              <p className="text-sm text-zinc-400">
                Change your avatar, email, password, or other Clerk account details.
              </p>
              <button
                onClick={() => openUserProfile()}
                className="mt-3 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-zinc-800"
              >
                Edit Clerk profile
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
