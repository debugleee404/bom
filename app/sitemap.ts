import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { loadBlogPosts } from "@/lib/blog";
import { BLOG_BOARDS } from "@/lib/blog-taxonomy";
import { loadPosts } from "@/lib/posts";
import { BOARDS } from "@/lib/taxonomy";

const BASE_URL = "https://benevolent-dango-95a17f.netlify.app";

function parseDate(value: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 새 글이 배포 없이 바로 사이트맵에 들어오도록 요청 때마다 최신 글을 읽습니다.
  await connection();
  const now = new Date();
  const posts = await loadPosts();
  const blogPosts = await loadBlogPosts();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${BASE_URL}/legal/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/legal/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/legal/disclaimer`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const boardRoutes: MetadataRoute.Sitemap = BOARDS.map((board) => ({
    url: `${BASE_URL}/board/${board.id}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: board.id === "all" ? 0.9 : 0.8,
  }));

  const blogBoardRoutes: MetadataRoute.Sitemap = BLOG_BOARDS.map((board) => ({
    url: `${BASE_URL}/blog/${board.id}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: board.id === "all" ? 0.8 : 0.7,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/posts/${encodeURIComponent(post.id)}`,
    lastModified: parseDate(post.postedAt) ?? now,
    changeFrequency: post.closed ? "monthly" : "weekly",
    priority: post.closed ? 0.4 : 0.7,
  }));

  const blogPostRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${BASE_URL}/blog/post/${encodeURIComponent(post.id)}`,
    lastModified: parseDate(post.publishedAt) ?? now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...boardRoutes,
    ...blogBoardRoutes,
    ...postRoutes,
    ...blogPostRoutes,
  ];
}
