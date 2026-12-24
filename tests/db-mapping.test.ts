import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  blogPostToRow,
  postToRow,
  rowToBlogPost,
  rowToPost,
  type BlogPostRow,
  type PostRow,
} from "../lib/db-mapping";
import { isBlogPost } from "../lib/blog-schema";
import { isPost } from "../lib/schema";
import type { BlogPost, Post } from "../lib/types";

const dataDir = path.join(process.cwd(), "data");
const legacyPosts = JSON.parse(
  fs.readFileSync(path.join(dataDir, "posts.json"), "utf8"),
) as Post[];
const legacyBlogPosts = JSON.parse(
  fs.readFileSync(path.join(dataDir, "blog-posts.json"), "utf8"),
) as BlogPost[];

test("posts.json의 모든 글은 DB 줄을 거쳐도 내용이 그대로다", () => {
  assert.ok(legacyPosts.length > 0);
  assert.equal(new Set(legacyPosts.map((post) => post.id)).size, legacyPosts.length);
  for (const post of legacyPosts) {
    const restored = rowToPost(postToRow(post));
    assert.deepEqual(restored, post, `글 ${post.id}가 달라졌습니다`);
    assert.ok(isPost(restored), `글 ${post.id}가 글 형식이 아닙니다`);
  }
});

test("blog-posts.json의 모든 글은 DB 줄을 거쳐도 내용이 그대로다", () => {
  assert.ok(legacyBlogPosts.length > 0);
  assert.equal(new Set(legacyBlogPosts.map((post) => post.id)).size, legacyBlogPosts.length);
  for (const post of legacyBlogPosts) {
    const restored = rowToBlogPost(blogPostToRow(post));
    assert.deepEqual(restored, post, `블로그 글 ${post.id}가 달라졌습니다`);
    assert.ok(isBlogPost(restored), `블로그 글 ${post.id}가 블로그 글 형식이 아닙니다`);
  }
});

test("DB 줄에 빈 칸(null)이 있어도 기본값으로 안전하게 읽는다", () => {
  const postRow: PostRow = {
    id: "t1",
    category: "jobs",
    title: "시험 글",
    company: null,
    location: null,
    regions: null,
    disabilities: null,
    role: "general",
    salary: null,
    deadline: null,
    closed: null,
    phone: null,
    email: null,
    url: null,
    author: null,
    posted_at: null,
    imported: null,
    body: "본문",
  };
  const post = rowToPost(postRow);
  assert.equal(post.company, "");
  assert.deepEqual(post.regions, []);
  assert.equal(post.closed, false);
  assert.equal(post.imported, false);
  assert.equal(post.postedAt, "");

  const blogRow: BlogPostRow = {
    id: "b1",
    category: "welfare",
    title: "블로그 시험",
    summary: null,
    body: "본문",
    author: null,
    published_at: "2026-12-24",
    source_url: null,
    blog_category: null,
    imported: null,
  };
  const blog = rowToBlogPost(blogRow);
  assert.equal(blog.summary, "");
  assert.equal(blog.sourceUrl, "");
  assert.equal(blog.blogCategory, "");
  assert.equal(blog.imported, false);
});
