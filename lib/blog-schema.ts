import { isBlogCategory } from "@/lib/blog-taxonomy";
import { seoulToday } from "@/lib/schema";
import type { BlogPost } from "@/lib/types";

const LIMITS = {
  title: 200,
  summary: 400,
  body: 20000,
  author: 80,
  url: 500,
  date: 20,
};

function text(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, max);
}

function validUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** 2026-11-28, 2026.11.28, 2026년 11월 28일을 모두 2026-11-28로 맞춥니다. */
export function normalizeDate(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const iso = trimmed.match(/^(\d{4})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})/);
  if (!iso) return "";
  const month = Number(iso[2]);
  const day = Number(iso[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  return `${iso[1]}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function summaryFromBody(body: string, title: string) {
  for (const line of body.split("\n")) {
    const clean = line.trim();
    if (clean.length >= 20) return clean.slice(0, 200);
  }
  return title.slice(0, 200);
}

export function parseBlogForm(
  formData: FormData,
  existing?: BlogPost,
): { post: BlogPost } | { errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const title = text(formData.get("title"), LIMITS.title);
  const categoryValue = text(formData.get("category"), 40);
  const body = text(formData.get("body"), LIMITS.body + 1);
  const summary = text(formData.get("summary"), LIMITS.summary);
  const author = text(formData.get("author"), LIMITS.author) || "일취월장";
  const sourceUrl = text(formData.get("sourceUrl"), LIMITS.url);
  const dateValue = text(formData.get("publishedAt"), LIMITS.date);
  const blogCategory = text(formData.get("blogCategory"), 60) || "봄과함께";

  if (title.length < 2) errors.title = "제목을 두 글자 이상 적어 주세요.";
  if (!isBlogCategory(categoryValue)) errors.category = "블로그 분류를 선택해 주세요.";
  if (body.length < 1) errors.body = "본문을 적어 주세요.";
  if (body.length > LIMITS.body) errors.body = "본문이 너무 깁니다. 2만 자 안으로 줄여 주세요.";
  if (!validUrl(sourceUrl)) {
    errors.sourceUrl = "원문 주소는 http 또는 https로 시작하는 주소여야 합니다.";
  }
  const publishedAt = normalizeDate(dateValue) || (existing ? existing.publishedAt : seoulToday());
  if (!publishedAt) {
    errors.publishedAt = "올린 날을 2026-11-28처럼 적어 주세요.";
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    post: {
      id: existing?.id ?? `b${Date.now().toString(36)}`,
      category: categoryValue as BlogPost["category"],
      title,
      summary: summary || summaryFromBody(body, title),
      body: body.slice(0, LIMITS.body),
      author,
      publishedAt: publishedAt || seoulToday(),
      sourceUrl,
      blogCategory,
      imported: existing?.imported ?? false,
    },
  };
}

export function isBlogPost(value: unknown): value is BlogPost {
  if (!value || typeof value !== "object") return false;
  const post = value as Partial<BlogPost>;
  return (
    typeof post.id === "string" &&
    post.id.length > 0 &&
    typeof post.category === "string" &&
    isBlogCategory(post.category) &&
    typeof post.title === "string" &&
    post.title.length > 0 &&
    typeof post.body === "string" &&
    post.body.length > 0 &&
    typeof post.publishedAt === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(post.publishedAt)
  );
}
