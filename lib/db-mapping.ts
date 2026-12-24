import type { BlogPost, Post } from "@/lib/types";

/**
 * Supabase 표(public.posts, public.blog_posts)의 한 줄과 사이트에서 쓰는 객체를 서로 바꿉니다.
 * 데이터베이스 칸 이름은 snake_case, 사이트 객체는 camelCase입니다.
 * 이 파일은 환경 변수나 네트워크를 쓰지 않는 순수 함수만 둡니다(시험에서 불러 씁니다).
 */

export type PostRow = {
  id: string;
  category: string;
  title: string;
  company: string | null;
  location: string | null;
  regions: string[] | null;
  disabilities: string[] | null;
  role: string | null;
  salary: string | null;
  deadline: string | null;
  closed: boolean | null;
  phone: string | null;
  email: string | null;
  url: string | null;
  author: string | null;
  posted_at: string | null;
  imported: boolean | null;
  body: string | null;
};

export type BlogPostRow = {
  id: string;
  category: string;
  title: string;
  summary: string | null;
  body: string | null;
  author: string | null;
  published_at: string | null;
  source_url: string | null;
  blog_category: string | null;
  imported: boolean | null;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => asString(item));
}

export function postToRow(post: Post): PostRow {
  return {
    id: post.id,
    category: post.category,
    title: post.title,
    company: post.company ?? "",
    location: post.location ?? "",
    regions: Array.isArray(post.regions) ? [...post.regions] : [],
    disabilities: Array.isArray(post.disabilities) ? [...post.disabilities] : [],
    role: post.role,
    salary: post.salary ?? "",
    deadline: post.deadline ?? "",
    closed: Boolean(post.closed),
    phone: post.phone ?? "",
    email: post.email ?? "",
    url: post.url ?? "",
    author: post.author ?? "",
    posted_at: post.postedAt ?? "",
    imported: Boolean(post.imported),
    body: post.body ?? "",
  };
}

export function rowToPost(row: PostRow): Post {
  return {
    id: asString(row.id),
    category: asString(row.category) as Post["category"],
    title: asString(row.title),
    company: asString(row.company),
    location: asString(row.location),
    regions: asStringArray(row.regions) as Post["regions"],
    disabilities: asStringArray(row.disabilities) as Post["disabilities"],
    role: asString(row.role) as Post["role"],
    salary: asString(row.salary),
    deadline: asString(row.deadline),
    closed: row.closed === true,
    phone: asString(row.phone),
    email: asString(row.email),
    url: asString(row.url),
    author: asString(row.author),
    postedAt: asString(row.posted_at),
    imported: row.imported === true,
    body: asString(row.body),
  };
}

export function blogPostToRow(post: BlogPost): BlogPostRow {
  return {
    id: post.id,
    category: post.category,
    title: post.title,
    summary: post.summary ?? "",
    body: post.body ?? "",
    author: post.author ?? "",
    published_at: post.publishedAt ?? "",
    source_url: post.sourceUrl ?? "",
    blog_category: post.blogCategory ?? "",
    imported: Boolean(post.imported),
  };
}

export function rowToBlogPost(row: BlogPostRow): BlogPost {
  return {
    id: asString(row.id),
    category: asString(row.category) as BlogPost["category"],
    title: asString(row.title),
    summary: asString(row.summary),
    body: asString(row.body),
    author: asString(row.author),
    publishedAt: asString(row.published_at),
    sourceUrl: asString(row.source_url),
    blogCategory: asString(row.blog_category),
    imported: row.imported === true,
  };
}
