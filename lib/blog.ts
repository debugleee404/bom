import fs from "fs";
import path from "path";
import { cache } from "react";
import { connection } from "next/server";
import { compareBlogPosts } from "@/lib/blog-filter";
import { blogPostToRow, rowToBlogPost } from "@/lib/db-mapping";
import { isBlogPost } from "@/lib/blog-schema";
import {
  countRowsForWrite,
  deleteBlogPostRow,
  selectBlogPostRowsFromDb,
  upsertBlogPostRows,
} from "@/lib/supabase";
import type { BlogPost } from "@/lib/types";

const blogPostsPath = path.join(process.cwd(), "data", "blog-posts.json");

/** 예전 방식: 저장소의 data/blog-posts.json을 그대로 읽습니다(DB가 없을 때 대신 씁니다). */
export function readBlogPosts(): BlogPost[] {
  const raw = fs.readFileSync(blogPostsPath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("data/blog-posts.json 은 블로그 자료 목록 배열이어야 합니다.");
  }
  return parsed.filter(isBlogPost).sort(compareBlogPosts);
}

const loadBlogPostsCached = cache(async (): Promise<BlogPost[]> => {
  const rows = await selectBlogPostRowsFromDb();
  if (rows && rows.length > 0) {
    const posts = rows.map(rowToBlogPost).filter(isBlogPost);
    if (posts.length > 0) return posts.sort(compareBlogPosts);
    console.warn("[blog] Supabase에서 읽은 줄을 블로그 글 형식으로 읽지 못해 JSON 파일로 대신합니다.");
  }
  return readBlogPosts();
});

export async function loadBlogPosts(): Promise<BlogPost[]> {
  return loadBlogPostsCached();
}

export async function getBlogPosts() {
  await connection();
  return loadBlogPosts();
}

export async function findBlogPost(id: string): Promise<BlogPost | undefined> {
  return (await loadBlogPosts()).find((post) => post.id === id);
}

/** Supabase 표가 비어 있을 때만 저장소의 data/blog-posts.json(28편)을 한 번에 옮겨 담습니다. */
async function seedBlogPostsIfEmpty() {
  const count = await countRowsForWrite("blog_posts");
  if (count > 0) return;
  let legacy: BlogPost[];
  try {
    legacy = readBlogPosts();
  } catch (error) {
    console.warn("[blog] 기본 블로그 파일을 읽지 못해 자동 채우기를 건너뜁니다.", error);
    return;
  }
  if (legacy.length === 0) return;
  await upsertBlogPostRows(legacy.map(blogPostToRow));
}

export async function saveBlogPost(post: BlogPost): Promise<void> {
  await seedBlogPostsIfEmpty();
  await upsertBlogPostRows([blogPostToRow(post)]);
}

export async function deleteBlogPost(id: string): Promise<void> {
  await seedBlogPostsIfEmpty();
  await deleteBlogPostRow(id);
}

export function blogPostsFilePath() {
  return blogPostsPath;
}
