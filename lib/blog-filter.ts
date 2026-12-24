import { blogCategoryLabel, isBlogBoard, type BlogBoardId } from "@/lib/blog-taxonomy";
import type { BlogPost } from "@/lib/types";

export const BLOG_PAGE_SIZE = 8;

export type BlogFilter = {
  board: BlogBoardId;
  q: string;
  page: number;
};

export type BlogPageResult = {
  items: BlogPost[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

function one(params: SearchParams, key: string) {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseBlogFilter(board: string, params: SearchParams): BlogFilter | null {
  if (!isBlogBoard(board)) return null;
  const pageValue = Number.parseInt(one(params, "page"), 10);
  return {
    board,
    q: one(params, "q").trim().slice(0, 80),
    page: Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1,
  };
}

export function compareBlogPosts(a: BlogPost, b: BlogPost) {
  if (a.publishedAt !== b.publishedAt) return a.publishedAt < b.publishedAt ? 1 : -1;
  return a.id < b.id ? 1 : -1;
}

export function blogHaystack(post: BlogPost) {
  return [post.title, post.summary, post.body, post.author, blogCategoryLabel(post.category)]
    .join("\n")
    .toLowerCase();
}

export function blogPostMatches(post: BlogPost, filter: BlogFilter) {
  if (filter.board !== "all" && post.category !== filter.board) return false;
  if (filter.q) {
    const text = blogHaystack(post);
    const tokens = filter.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.every((token) => text.includes(token))) return false;
  }
  return true;
}

export function filterBlogPosts(
  posts: BlogPost[],
  filter: BlogFilter,
  pageSize = BLOG_PAGE_SIZE,
): BlogPageResult {
  const filtered = posts.filter((post) => blogPostMatches(post, filter)).sort(compareBlogPosts);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(filter.page, pageCount);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageCount,
    pageSize,
  };
}

export function blogHref(filter: BlogFilter, overrides: Partial<BlogFilter> = {}) {
  const next = { ...filter, ...overrides };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  const path = `/blog/${next.board}`;
  return query ? `${path}?${query}` : path;
}
