# Kommunity

A focused, single-community discussion forum built with Next.js App Router, Clerk, MongoDB/Mongoose, Cloudinary, Tiptap, Tailwind, and TypeScript.

## Setup

1. Copy `.env.example` to `.env.local` and fill in Clerk, MongoDB Atlas, and Cloudinary credentials.
2. In Cloudinary, ensure signed uploads are enabled for the account and configure any desired upload preset restrictions.
3. Run `pnpm install` and `pnpm dev`.

Unauthenticated visitors can read discussions. Clerk-authenticated members can publish, upload signed Cloudinary images, comment/reply, and vote. Set Clerk webhooks or call `/api/users/sync` after sign-in to keep profile metadata synchronized.

## Security notes

Cloudinary API secrets stay server-side: browsers receive only a short-lived signed upload payload. Post, comment, and vote mutations verify the Clerk user server-side. MongoDB enforces one vote per user and post with a compound unique index.
