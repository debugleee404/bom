import fs from "fs";
import path from "path";
import { connection } from "next/server";
import { comparePosts } from "@/lib/filter";
import { isPost } from "@/lib/schema";
import type { Post } from "@/lib/types";

const postsPath = path.join(process.cwd(), "data", "posts.json");

export function readPosts(): Post[] {
  const raw = fs.readFileSync(postsPath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("data/posts.json 은 글 목록 배열이어야 합니다.");
  }
  const posts = parsed.filter(isPost);
  return posts.sort(comparePosts);
}

export async function getPosts() {
  await connection();
  return readPosts();
}

export function writePosts(posts: Post[]) {
  const sorted = [...posts].sort(comparePosts);
  const json = `${JSON.stringify(sorted, null, 2)}\n`;
  const temporary = `${postsPath}.tmp`;
  fs.writeFileSync(temporary, json, "utf8");
  fs.renameSync(temporary, postsPath);
}

export function postsFilePath() {
  return postsPath;
}
