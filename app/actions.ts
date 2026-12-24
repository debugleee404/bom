"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminToken, isAdmin, passwordMatches } from "@/lib/auth";
import { fetchNaverPost, type BlogPreview } from "@/lib/blog-import";
import { parseBlogForm } from "@/lib/blog-schema";
import { readBlogPosts, writeBlogPosts } from "@/lib/blog";
import { readPosts, writePosts } from "@/lib/posts";
import { parsePostForm } from "@/lib/schema";
import type { FormState } from "@/lib/types";

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  };
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!process.env.ADMIN_PASSWORD) {
    return {
      ok: false,
      message: "서버에 관리자 비밀번호가 없습니다. ADMIN_PASSWORD 환경 변수를 설정해 주세요.",
    };
  }
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return { ok: false, message: "비밀번호가 올바르지 않습니다." };
  }
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, adminToken(), cookieOptions());
  redirect("/admin?status=in");
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete(ADMIN_COOKIE);
  redirect("/admin");
}

export async function savePostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { ok: false, message: "다시 로그인해 주세요." };
  const posts = readPosts();
  const id = String(formData.get("id") ?? "").trim();
  const existing = id ? posts.find((post) => post.id === id) : undefined;
  if (id && !existing) return { ok: false, message: "수정할 글을 찾지 못했습니다." };
  const parsed = parsePostForm(formData, existing);
  if ("errors" in parsed) {
    return { ok: false, message: "입력한 내용을 다시 확인해 주세요.", fieldErrors: parsed.errors };
  }
  const next = existing
    ? posts.map((post) => (post.id === existing.id ? parsed.post : post))
    : [parsed.post, ...posts];
  try {
    writePosts(next);
  } catch {
    return {
      ok: false,
      message:
        "이 서버에는 파일을 저장할 수 없습니다. 아래 JSON 내려받기로 파일을 받은 뒤 data/posts.json을 바꾸고 다시 배포해 주세요.",
    };
  }
  revalidatePath("/", "layout");
  redirect("/admin?status=saved");
}

export async function saveBlogPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { ok: false, message: "다시 로그인해 주세요." };
  const posts = readBlogPosts();
  const id = String(formData.get("id") ?? "").trim();
  const existing = id ? posts.find((post) => post.id === id) : undefined;
  if (id && !existing) return { ok: false, message: "수정할 블로그 자료를 찾지 못했습니다." };
  const parsed = parseBlogForm(formData, existing);
  if ("errors" in parsed) {
    return { ok: false, message: "입력한 내용을 다시 확인해 주세요.", fieldErrors: parsed.errors };
  }
  const next = existing
    ? posts.map((post) => (post.id === existing.id ? parsed.post : post))
    : [parsed.post, ...posts];
  try {
    writeBlogPosts(next);
  } catch {
    return {
      ok: false,
      message:
        "이 서버에는 파일을 저장할 수 없습니다. 아래 ‘이 글 JSON 내려받기’로 파일을 받아 data/blog-posts.json에 넣거나, 일취월장 운영진에게 저장을 부탁해 주세요.",
    };
  }
  revalidatePath("/", "layout");
  redirect("/admin?tab=blog&status=blog-saved");
}

export async function deleteBlogPostAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin?tab=blog");
  const id = String(formData.get("id") ?? "");
  const posts = readBlogPosts();
  if (!posts.some((post) => post.id === id)) redirect("/admin?tab=blog&status=blog-missing");
  try {
    writeBlogPosts(posts.filter((post) => post.id !== id));
  } catch {
    redirect("/admin?tab=blog&status=blog-write-failed");
  }
  revalidatePath("/", "layout");
  redirect("/admin?tab=blog&status=blog-deleted");
}

/** 네이버 블로그 글 주소로 제목·본문·분류를 미리 채웁니다. */
export async function importBlogPreviewAction(input: string): Promise<BlogPreview> {
  if (!(await isAdmin())) {
    return { ok: false, message: "다시 로그인해 주세요." };
  }
  return fetchNaverPost(input);
}

export async function deletePostAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  const posts = readPosts();
  if (!posts.some((post) => post.id === id)) redirect("/admin?status=missing");
  try {
    writePosts(posts.filter((post) => post.id !== id));
  } catch {
    redirect("/admin?status=write-failed");
  }
  revalidatePath("/", "layout");
  redirect("/admin?status=deleted");
}

