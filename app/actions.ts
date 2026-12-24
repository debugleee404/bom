"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, adminToken, isAdmin, passwordMatches } from "@/lib/auth";
import { fetchNaverPost, type BlogPreview } from "@/lib/blog-import";
import { parseBlogForm } from "@/lib/blog-schema";
import { deleteBlogPost, findBlogPost, saveBlogPost } from "@/lib/blog";
import { deletePost, findPost, savePost } from "@/lib/posts";
import { parsePostForm } from "@/lib/schema";
import {
  SupabaseConfigError,
  SupabaseTableMissingError,
  SupabaseWriteError,
} from "@/lib/supabase";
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

/** 글을 저장·삭제한 뒤 모든 목록·게시판·검색·상세·사이트맵이 다음 요청부터 새 내용을 보게 합니다. */
function revalidateContent() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
}

function saveErrorMessage(error: unknown, kind: "post" | "blog"): string {
  const exportGuide =
    kind === "post"
      ? "급한 대로는 아래 ‘JSON 내려받기’로 파일을 받아 일취월장 운영진에게 보내 주세요."
      : "급한 대로는 아래 ‘이 글 JSON 내려받기’로 파일을 받아 일취월장 운영진에게 보내 주세요.";
  if (error instanceof SupabaseConfigError) {
    return `지금은 데이터베이스(Supabase) 저장 설정이 아직 끝나지 않아 글을 저장하지 못했습니다. 일취월장 운영진(광야 님)에게 알려 주세요. ${exportGuide}`;
  }
  if (error instanceof SupabaseTableMissingError) {
    return `데이터베이스에 글을 담을 표가 아직 만들어지지 않아 저장하지 못했습니다. 운영진이 안내한 SQL을 한 번 실행하면 바로 저장됩니다. ${exportGuide}`;
  }
  if (error instanceof SupabaseWriteError) {
    console.warn(`[actions] Supabase 저장 실패: ${error.status} ${error.message}`);
    return "데이터베이스에 저장하지 못했습니다. 잠시 뒤 다시 해 주세요. 계속 안 되면 운영진에게 알려 주세요.";
  }
  console.error("[actions] 알 수 없는 저장 오류", error);
  return `글을 저장하지 못했습니다. 잠시 뒤 다시 해 주세요. ${exportGuide}`;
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
  const id = String(formData.get("id") ?? "").trim();
  const existing = id ? await findPost(id) : undefined;
  if (id && !existing) return { ok: false, message: "수정할 글을 찾지 못했습니다." };
  const parsed = parsePostForm(formData, existing);
  if ("errors" in parsed) {
    return { ok: false, message: "입력한 내용을 다시 확인해 주세요.", fieldErrors: parsed.errors };
  }
  try {
    await savePost(parsed.post);
  } catch (error) {
    return { ok: false, message: saveErrorMessage(error, "post") };
  }
  revalidateContent();
  redirect("/admin?status=saved");
}

export async function saveBlogPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { ok: false, message: "다시 로그인해 주세요." };
  const id = String(formData.get("id") ?? "").trim();
  const existing = id ? await findBlogPost(id) : undefined;
  if (id && !existing) return { ok: false, message: "수정할 블로그 자료를 찾지 못했습니다." };
  const parsed = parseBlogForm(formData, existing);
  if ("errors" in parsed) {
    return { ok: false, message: "입력한 내용을 다시 확인해 주세요.", fieldErrors: parsed.errors };
  }
  try {
    await saveBlogPost(parsed.post);
  } catch (error) {
    return { ok: false, message: saveErrorMessage(error, "blog") };
  }
  revalidateContent();
  redirect("/admin?tab=blog&status=blog-saved");
}

export async function deleteBlogPostAction(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin?tab=blog");
  const id = String(formData.get("id") ?? "");
  const existing = await findBlogPost(id);
  if (!existing) redirect("/admin?tab=blog&status=blog-missing");
  try {
    await deleteBlogPost(id);
  } catch (error) {
    console.warn("[actions] 블로그 자료 삭제 실패", error instanceof Error ? error.name : "");
    redirect("/admin?tab=blog&status=blog-write-failed");
  }
  revalidateContent();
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
  const existing = await findPost(id);
  if (!existing) redirect("/admin?status=missing");
  try {
    await deletePost(id);
  } catch (error) {
    console.warn("[actions] 글 삭제 실패", error instanceof Error ? error.name : "");
    redirect("/admin?status=write-failed");
  }
  revalidateContent();
  redirect("/admin?status=deleted");
}
