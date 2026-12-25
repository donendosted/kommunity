"use client";

import Link from "next/link";
import { SignInButton, UserAvatar, useUser } from "@clerk/nextjs";
import { LogIn, MessageCircle, Search } from "lucide-react";

export function ForumNav() {
  const { isLoaded, isSignedIn, user } = useUser();
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-zinc-950/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link href="/forum" className="flex shrink-0 items-center gap-2 font-bold">
          <MessageCircle className="text-indigo-400" />{" "}
          <span className="hidden sm:inline">Kommunity</span>
        </Link>
        <div className="flex max-w-md flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-zinc-500">
          <Search size={17} />
          <input
            aria-label="Search posts"
            placeholder="Search discussions"
            className="w-full bg-transparent text-sm text-white outline-none"
          />
        </div>
        <div className="ml-auto">
          {isLoaded &&
            (isSignedIn ? (
              <Link
                href={`/profile/${user?.id}`}
                aria-label="Open your profile"
                className="block rounded-full ring-offset-2 ring-offset-zinc-950 hover:ring-2 hover:ring-indigo-400"
              >
                <UserAvatar appearance={{ elements: { avatarBox: "h-8 w-8" } }} />
              </Link>
            ) : (
              <SignInButton mode="modal">
                <button className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3 py-2 text-sm font-medium">
                  <LogIn size={16} /> Sign in
                </button>
              </SignInButton>
            ))}
        </div>
      </div>
    </header>
  );
}
