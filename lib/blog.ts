import fs from "fs";
import path from "path";
import { connection } from "next/server";
import { compareBlogPosts } from "@/lib/blog-filter";
import { isBlogPost } from "@/lib/blog-schema";
import type { BlogPost } from "@/lib/types";

const blogPostsPath = path.join(process.cwd(), "data", "blog-posts.json");

export function readBlogPosts(): BlogPost[] {
  const raw = fs.readFileSync(blogPostsPath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("data/blog-posts.json 은 블로그 자료 목록 배열이어야 합니다.");
  }
  return parsed.filter(isBlogPost).sort(compareBlogPosts);
}

export async function getBlogPosts() {
  await connection();
  return readBlogPosts();
}

export function writeBlogPosts(posts: BlogPost[]) {
  const sorted = [...posts].sort(compareBlogPosts);
  const json = `${JSON.stringify(sorted, null, 2)}\n`;
  const temporary = `${blogPostsPath}.tmp`;
  fs.writeFileSync(temporary, json, "utf8");
  fs.renameSync(temporary, blogPostsPath);
}

export function blogPostsFilePath() {
  return blogPostsPath;
}
