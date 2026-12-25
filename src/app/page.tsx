import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";

export default function Home() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-6">
      <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[120px]" />
      <nav className="absolute inset-x-0 top-0 mx-auto flex max-w-6xl items-center justify-between p-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <MessageCircle className="text-indigo-400" /> Kommunity
        </Link>
        <Link href="/forum" className="text-sm text-zinc-400 transition hover:text-white">
          Browse forum
        </Link>
      </nav>
      <section className="relative mx-auto max-w-3xl text-center">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-zinc-300">
          <span className="h-2 w-2 rounded-full bg-indigo-400" /> One community, many good ideas
        </div>
        <h1 className="text-5xl font-bold tracking-[-0.05em] text-balance text-white sm:text-7xl">
          Welcome to <span className="text-indigo-400">Kommunity</span>
        </h1>
        <p className="mx-auto mt-7 max-w-xl text-lg leading-8 text-pretty text-zinc-400 sm:text-xl">
          A place to share ideas, start discussions, and build our community together.
        </p>
        <Link
          href="/forum"
          className="mt-10 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-indigo-950 transition hover:bg-indigo-400"
        >
          Open Forum <ArrowRight size={18} />
        </Link>
      </section>
      <p className="absolute bottom-7 text-sm text-zinc-600">
        A thoughtful corner of the internet.
      </p>
    </main>
  );
}
