#!/usr/bin/env node
// data/posts.json, data/blog-posts.json으로 Supabase SQL Editor에서 붙여넣을 수 있는
// 시드 SQL(supabase/seed/*.sql)을 다시 만듭니다.
//   node scripts/generate-seed-sql.mjs
// 글이 바뀌면 다시 실행해 supabase/seed 폴더를 새로 만들어 주세요.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blogPostToRow, postToRow } from "./lib/db-mapping.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const seedDir = path.join(root, "supabase", "seed");
const POSTS_PER_FILE = 150;

const POST_COLUMNS = [
  "id",
  "category",
  "title",
  "company",
  "location",
  "regions",
  "disabilities",
  "role",
  "salary",
  "deadline",
  "closed",
  "phone",
  "email",
  "url",
  "author",
  "posted_at",
  "imported",
  "body",
];
const BLOG_COLUMNS = [
  "id",
  "category",
  "title",
  "summary",
  "body",
  "author",
  "published_at",
  "source_url",
  "blog_category",
  "imported",
];

const text = (value) => {
  const clean = String(value ?? "");
  if (clean.includes("\u0000")) throw new Error("NUL 문자가 든 값은 DB에 넣을 수 없습니다.");
  return `'${clean.replace(/'/g, "''")}'`;
};
const textArray = (values) =>
  values.length === 0
    ? "'{}'::text[]"
    : `array[${values.map((value) => text(value)).join(", ")}]::text[]`;
const bool = (value) => (value ? "true" : "false");

function postValues(row) {
  return `(${[
    text(row.id),
    text(row.category),
    text(row.title),
    text(row.company),
    text(row.location),
    textArray(row.regions),
    textArray(row.disabilities),
    text(row.role),
    text(row.salary),
    text(row.deadline),
    bool(row.closed),
    text(row.phone),
    text(row.email),
    text(row.url),
    text(row.author),
    text(row.posted_at),
    bool(row.imported),
    text(row.body),
  ].join(", ")})`;
}

function blogValues(row) {
  return `(${[
    text(row.id),
    text(row.category),
    text(row.title),
    text(row.summary),
    text(row.body),
    text(row.author),
    text(row.published_at),
    text(row.source_url),
    text(row.blog_category),
    bool(row.imported),
  ].join(", ")})`;
}

function buildUpsert(table, columns, valuesList) {
  const setClause = columns
    .filter((column) => column !== "id")
    .map((column) => `  ${column} = excluded.${column}`)
    .join(",\n");
  return (
    `insert into public.${table} (${columns.join(", ")})\nvalues\n` +
    valuesList.join(",\n") +
    `\non conflict (id) do update set\n${setClause};\n`
  );
}

const posts = JSON.parse(fs.readFileSync(path.join(root, "data", "posts.json"), "utf8"));
const blogPosts = JSON.parse(fs.readFileSync(path.join(root, "data", "blog-posts.json"), "utf8"));

fs.mkdirSync(seedDir, { recursive: true });
for (const name of fs.readdirSync(seedDir)) {
  if (name.endsWith(".sql")) fs.rmSync(path.join(seedDir, name));
}

const postChunks = [];
for (let index = 0; index < posts.length; index += POSTS_PER_FILE) {
  postChunks.push(posts.slice(index, index + POSTS_PER_FILE));
}
postChunks.forEach((chunk, index) => {
  const part = String(index + 1).padStart(2, "0");
  const header =
    `-- 일취월장 posts 시드 ${index + 1}/${postChunks.length} (${chunk.length}건, 전체 ${posts.length}건)\n` +
    `-- Supabase SQL Editor에서 migrations SQL을 실행한 뒤 이 파일을 차례로 붙여넣고 Run 하세요.\n` +
    `-- 여러 번 실행해도 같은 글이 중복되지 않습니다(id 기준 upsert).\n\n`;
  fs.writeFileSync(
    path.join(seedDir, `posts-${part}.sql`),
    header + buildUpsert("posts", POST_COLUMNS, chunk.map(postToRow).map(postValues)),
  );
});

fs.writeFileSync(
  path.join(seedDir, "blog-posts.sql"),
  `-- 일취월장 blog_posts 시드 (${blogPosts.length}편)\n` +
    `-- Supabase SQL Editor에서 붙여넣고 Run 하세요. 여러 번 실행해도 중복되지 않습니다.\n\n` +
    buildUpsert(
      "blog_posts",
      BLOG_COLUMNS,
      blogPosts.map(blogPostToRow).map(blogValues),
    ),
);

console.log(
  `시드 SQL을 만들었습니다: supabase/seed/ (posts ${postChunks.length}개 파일, ${posts.length}건 / blog-posts.sql, ${blogPosts.length}편)`,
);
