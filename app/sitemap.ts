import type { MetadataRoute } from "next";
import { readBlogPosts } from "@/lib/blog";
import { BLOG_BOARDS } from "@/lib/blog-taxonomy";
import { readPosts } from "@/lib/posts";
import { BOARDS } from "@/lib/taxonomy";

const BASE_URL = "https://benevolent-dango-95a17f.netlify.app";

function parseDate(value: string): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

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

  const postRoutes: MetadataRoute.Sitemap = readPosts().map((post) => ({
    url: `${BASE_URL}/posts/${encodeURIComponent(post.id)}`,
    lastModified: parseDate(post.postedAt) ?? now,
    changeFrequency: post.closed ? "monthly" : "weekly",
    priority: post.closed ? 0.4 : 0.7,
  }));

  const blogPostRoutes: MetadataRoute.Sitemap = readBlogPosts().map((post) => ({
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
