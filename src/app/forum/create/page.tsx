"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk, useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { X, Upload } from "lucide-react";
import { PostEditor } from "@/components/post-editor";
import { ForumNav } from "../_components/forum-nav";
type Uploaded = { url: string; publicId: string };
export default function CreatePost() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();
  const { openSignIn } = useClerk();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [flairs, setFlairs] = useState<string[]>([]);
  const [availableFlairs, setAvailableFlairs] = useState<string[]>([]);
  const [images, setImages] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  useEffect(() => {
    if (isLoaded && !isSignedIn) openSignIn();
  }, [isLoaded, isSignedIn, openSignIn]);
  useEffect(() => {
    fetch("/api/flairs")
      .then((r) => r.json())
      .then((d) => setAvailableFlairs(d.flairs || []));
  }, []);
  async function upload(files: FileList | null) {
    if (!files) return;
    const valid = [...files]
      .filter((f) => f.type.startsWith("image/") && f.size <= 8 * 1024 * 1024)
      .slice(0, 6 - images.length);
    if (!valid.length) return toast.error("Choose images under 8 MB");
    setUploading(true);
    try {
      const sig = await (await fetch("/api/uploads/signature", { method: "POST" })).json();
      if (!sig.signature) throw new Error(sig.error);
      const added = await Promise.all(
        valid.map(async (file) => {
          const form = new FormData();
          form.append("file", file);
          form.append("api_key", sig.apiKey);
          form.append("timestamp", String(sig.timestamp));
          form.append("folder", sig.folder);
          form.append("signature", sig.signature);
          const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`, {
            method: "POST",
            body: form,
          });
          const d = await res.json();
          if (!res.ok) throw new Error(d.error?.message);
          return { url: d.secure_url, publicId: d.public_id };
        }),
      );
      setImages((x) => [...x, ...added]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
    setUploading(false);
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim().length < 3 || content.replace(/<[^>]*>/g, "").trim().length < 1)
      return toast.error("A title and post content are required");
    setBusy(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content, flairs, images }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error);
      setBusy(false);
      return;
    }
    toast.success("Post published");
    router.push(`/forum/post/${data.post._id}`);
  }
  return (
    <>
      <ForumNav />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Create a post</h1>
        <p className="mt-2 text-zinc-400">Share an idea with the community.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-medium">
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={180}
              placeholder="What would you like to discuss?"
              className="mt-2 w-full rounded-lg border border-white/10 bg-zinc-900 p-3 text-white outline-none focus:border-indigo-400"
            />
          </label>
          <fieldset>
            <legend className="text-sm font-medium">
              Flairs <span className="text-zinc-500">(optional — choose any)</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {availableFlairs.map((item) => (
                <label
                  key={item}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm ${flairs.includes(item) ? "border-indigo-400 bg-indigo-400/15 text-indigo-200" : "border-white/10 text-zinc-400"}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={flairs.includes(item)}
                    onChange={() =>
                      setFlairs((current) =>
                        current.includes(item)
                          ? current.filter((value) => value !== item)
                          : [...current, item],
                      )
                    }
                  />
                  {item}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <p className="mb-2 text-sm font-medium">Your post</p>
            <PostEditor value={content} onChange={setContent} />
          </div>
          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 px-4 py-3 text-sm text-zinc-300 hover:border-indigo-400">
              <Upload size={16} />
              {uploading ? "Uploading…" : "Add images"}
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                disabled={uploading}
                onChange={(e) => upload(e.target.files)}
              />
            </label>
            <p className="mt-2 text-xs text-zinc-500">
              PNG, JPG, WebP or GIF · maximum 8 MB each · up to 6 images
            </p>
            {images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-3">
                {images.map((image, i) => (
                  <div className="relative" key={image.publicId}>
                    <img
                      className="h-20 w-20 rounded-lg object-cover"
                      src={image.url}
                      alt="Selected upload"
                    />
                    <button
                      type="button"
                      onClick={() => setImages((xs) => xs.filter((_, x) => x !== i))}
                      className="absolute -top-2 -right-2 rounded-full bg-zinc-700 p-1"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button
            disabled={!isSignedIn || busy || uploading}
            className="rounded-lg bg-indigo-500 px-5 py-3 font-semibold disabled:opacity-50"
          >
            {busy ? "Publishing…" : "Publish Post"}
          </button>
        </form>
      </main>
    </>
  );
}
