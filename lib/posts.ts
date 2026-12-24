import fs from "fs";
import path from "path";
import { cache } from "react";
import { connection } from "next/server";
import { comparePosts } from "@/lib/filter";
import { postToRow, rowToPost } from "@/lib/db-mapping";
import { isPost } from "@/lib/schema";
import {
  countRowsForWrite,
  deletePostRow,
  selectPostRowsFromDb,
  upsertPostRows,
} from "@/lib/supabase";
import type { Post } from "@/lib/types";

const postsPath = path.join(process.cwd(), "data", "posts.json");

/**
 * 예전 방식: 저장소에 들어 있는 data/posts.json을 그대로 읽습니다.
 * 이제는 Supabase 표(public.posts)가 우선이고, 표가 아직 없거나 비어 있을 때만 이 파일을 씁니다.
 */
export function readPosts(): Post[] {
  const raw = fs.readFileSync(postsPath, "utf8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("data/posts.json 은 글 목록 배열이어야 합니다.");
  }
  const posts = parsed.filter(isPost);
  return posts.sort(comparePosts);
}

const loadPostsCached = cache(async (): Promise<Post[]> => {
  const rows = await selectPostRowsFromDb();
  if (rows && rows.length > 0) {
    const posts = rows.map(rowToPost).filter(isPost);
    if (posts.length > 0) return posts.sort(comparePosts);
    console.warn("[posts] Supabase에서 읽은 줄을 글 형식으로 읽지 못해 JSON 파일로 대신합니다.");
  }
  return readPosts();
});

/** 요청이 들어올 때마다 Supabase(또는 대신 JSON 파일)에서 글을 읽습니다. */
export async function loadPosts(): Promise<Post[]> {
  return loadPostsCached();
}

export async function getPosts() {
  await connection();
  return loadPosts();
}

export async function findPost(id: string): Promise<Post | undefined> {
  return (await loadPosts()).find((post) => post.id === id);
}

/** Supabase 표가 비어 있을 때만 저장소의 data/posts.json(567건)을 한 번에 옮겨 담습니다. */
async function seedPostsIfEmpty() {
  const count = await countRowsForWrite("posts");
  if (count > 0) return;
  let legacy: Post[];
  try {
    legacy = readPosts();
  } catch (error) {
    console.warn("[posts] 기본 글 파일을 읽지 못해 자동 채우기를 건너뜁니다.", error);
    return;
  }
  if (legacy.length === 0) return;
  await upsertPostRows(legacy.map(postToRow));
}

/** 새 글이면 넣고, 같은 id가 있으면 고칩니다. 관리자 확인은 부르는 쪽(서버 액션)에서 합니다. */
export async function savePost(post: Post): Promise<void> {
  await seedPostsIfEmpty();
  await upsertPostRows([postToRow(post)]);
}

export async function deletePost(id: string): Promise<void> {
  await seedPostsIfEmpty();
  await deletePostRow(id);
}

export function postsFilePath() {
  return postsPath;
}
