import { z } from "zod";
export const postSchema = z.object({
  title: z.string().trim().min(3).max(180),
  content: z.string().min(1).max(50000),
  flair: z.string().trim().max(40).optional().default(""),
  images: z
    .array(z.object({ url: z.url(), publicId: z.string() }))
    .max(6)
    .default([]),
});
export const commentSchema = z.object({
  content: z.string().trim().min(1).max(5000),
  parentId: z.string().optional().nullable(),
});
