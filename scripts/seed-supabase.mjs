#!/usr/bin/env node
// 일취월장 글(data/posts.json 567건, data/blog-posts.json 28편)을 Supabase 표로 옮깁니다.
//
// 사용법:
//   node scripts/seed-supabase.mjs --dry-run   파일만 점검합니다(네트워크·키 필요 없음).
//   node scripts/seed-supabase.mjs --check     Supabase 표의 줄 수와 파일 건수를 비교합니다(읽기만).
//   SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed-supabase.mjs
//                                              실제로 넣습니다. 여러 번 실행해도 같은 결과입니다(멱등).
//
// 환경 변수:
//   SUPABASE_URL               없으면 기존 일취월장 프로젝트 주소를 씁니다.
//   SUPABASE_SERVICE_ROLE_KEY  실제로 넣을 때 꼭 필요합니다. 서버/로컬 환경에만 두고 저장소에 올리지 마세요.
//   NEXT_PUBLIC_SUPABASE_ANON_KEY  --check에서만 대신 쓸 수 있습니다(없으면 공개 publishable 키).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { blogPostToRow, postToRow } from "./lib/db-mapping.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsFile = path.join(root, "data", "posts.json");
const blogFile = path.join(root, "data", "blog-posts.json");
const migrationFile = path.join(
  root,
  "supabase",
  "migrations",
  "20261224000000_create_posts_tables.sql",
);

const DEFAULT_SUPABASE_URL = "https://hufwjjgxkjlosvfhbqiw.supabase.co";
const DEFAULT_PUBLISHABLE_KEY = "sb_publishable_xifi6i46BMy3I-VTSyNX_Q_goIrjpwg";

const mode = process.argv.includes("--dry-run")
  ? "dry-run"
  : process.argv.includes("--check")
    ? "check"
    : "apply";

function readJsonArray(file, label) {
  if (!fs.existsSync(file)) throw new Error(`${label} 파일이 없습니다: ${file}`);
  const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(parsed)) throw new Error(`${label} 파일은 배열이어야 합니다: ${file}`);
  return parsed;
}

const posts = readJsonArray(postsFile, "posts.json");
const blogPosts = readJsonArray(blogFile, "blog-posts.json");

function duplicateIds(items) {
  const seen = new Set();
  const dup = new Set();
  for (const item of items) {
    const id = String(item?.id ?? "");
    if (seen.has(id)) dup.add(id);
    seen.add(id);
  }
  return [...dup];
}

function validate(items, label, required) {
  const problems = [];
  for (const item of items) {
    const id = String(item?.id ?? "");
    if (!id) problems.push(`${label}: id가 없는 글이 있습니다.`);
    for (const key of required) {
      if (typeof item?.[key] !== "string" || item[key].length === 0) {
        problems.push(`${label} ${id || "(id 없음)"}: ${key} 값이 비어 있습니다.`);
      }
    }
  }
  return problems;
}

const postRows = posts.map(postToRow);
const blogRows = blogPosts.map(blogPostToRow);
const problems = [
  ...validate(posts, "posts", ["id", "category", "title", "body"]),
  ...validate(blogPosts, "blog_posts", ["id", "category", "title", "body"]),
];
for (const id of duplicateIds(posts)) problems.push(`posts: id가 겹칩니다 → ${id}`);
for (const id of duplicateIds(blogPosts)) problems.push(`blog_posts: id가 겹칩니다 → ${id}`);

const postPayload = JSON.stringify(postRows);
const blogPayload = JSON.stringify(blogRows);

console.log("== 일취월장 Supabase 시드 점검 ==");
console.log(`posts.json        : ${posts.length}건 (${Buffer.byteLength(fs.readFileSync(postsFile))}바이트)`);
console.log(`blog-posts.json   : ${blogPosts.length}편 (${Buffer.byteLength(fs.readFileSync(blogFile))}바이트)`);
console.log(`posts 표로 바꿀 줄: ${postRows.length}개 (보낼 크기 ${Buffer.byteLength(postPayload)}바이트)`);
console.log(`blog_posts 줄      : ${blogRows.length}개 (보낼 크기 ${Buffer.byteLength(blogPayload)}바이트)`);
console.log(`마이그레이션 SQL   : ${fs.existsSync(migrationFile) ? "있음" : "없음"}`);
if (problems.length > 0) {
  console.error("\n문제가 있습니다:");
  for (const problem of problems.slice(0, 20)) console.error(` - ${problem}`);
  process.exitCode = 1;
} else {
  console.log("점검 결과: id 겹침 없음, 필수 칸 비어 있음 없음");
}

function supabaseUrl() {
  return (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(
    /\/+$/,
    "",
  );
}

async function countRows(table, key) {
  const res = await fetch(`${supabaseUrl()}/rest/v1/${table}?select=id`, {
    method: "HEAD",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      Prefer: "count=exact",
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${table} 개수 세기 실패(HTTP ${res.status}): ${body.slice(0, 200)}`);
  }
  const range = res.headers.get("content-range") || "";
  const total = Number.parseInt(range.split("/")[1] ?? "", 10);
  if (!Number.isFinite(total)) throw new Error(`${table} 개수 응답을 읽지 못했습니다: ${range}`);
  return total;
}

async function upsert(table, rows, payload, key) {
  const res = await fetch(`${supabaseUrl()}/rest/v1/${table}?on_conflict=id`, {
    method: "POST",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: payload,
  });
  if (!res.ok) {
    const body = await res.text();
    const hint =
      res.status === 404
        ? "\n표가 아직 없으면 supabase/migrations/20261224000000_create_posts_tables.sql을 Supabase SQL Editor에서 먼저 실행해 주세요."
        : `\n(총 ${rows.length}줄)`;
    throw new Error(`${table} 저장 실패(HTTP ${res.status}): ${body.slice(0, 300)}${hint}`);
  }
}

async function main() {
  if (mode === "dry-run") {
    console.log("\n[dry-run] 네트워크에 연결하지 않았습니다. 준비가 끝났습니다.");
    return;
  }

  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const publicKey =
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim() || DEFAULT_PUBLISHABLE_KEY;

  if (mode === "check") {
    const key = serviceKey || publicKey;
    const dbPosts = await countRows("posts", key);
    const dbBlog = await countRows("blog_posts", key);
    console.log(`\n[check] Supabase posts      : ${dbPosts}건 (파일 ${posts.length}건)`);
    console.log(`[check] Supabase blog_posts : ${dbBlog}편 (파일 ${blogPosts.length}편)`);
    const same = dbPosts === posts.length && dbBlog === blogPosts.length;
    console.log(same ? "[check] DB와 파일 건수가 같습니다." : "[check] 건수가 다릅니다. 시드를 실행해 주세요.");
    if (!same) process.exitCode = 1;
    return;
  }

  if (!serviceKey) {
    console.error(
      "\nSUPABASE_SERVICE_ROLE_KEY가 없어 실제로 저장하지 않았습니다.\n" +
        "Supabase 대시보드 → Project Settings → API Keys의 secret(service_role) 키를 이 명령을 실행하는 환경에만 넣어 주세요.\n" +
        "예) SUPABASE_SERVICE_ROLE_KEY='...' node scripts/seed-supabase.mjs",
    );
    process.exitCode = 1;
    return;
  }
  if (problems.length > 0) {
    console.error("\n파일 점검에서 문제가 있어 저장하지 않았습니다.");
    process.exitCode = 1;
    return;
  }

  console.log("\n[apply] Supabase에 저장합니다…");
  await upsert("posts", postRows, postPayload, serviceKey);
  console.log(` - posts ${postRows.length}건 저장(넣기·고치기)`);
  await upsert("blog_posts", blogRows, blogPayload, serviceKey);
  console.log(` - blog_posts ${blogRows.length}편 저장(넣기·고치기)`);

  const dbPosts = await countRows("posts", serviceKey);
  const dbBlog = await countRows("blog_posts", serviceKey);
  console.log(`\n[apply] 확인: Supabase posts ${dbPosts}건, blog_posts ${dbBlog}편`);
  if (dbPosts !== posts.length || dbBlog !== blogPosts.length) {
    console.error("[apply] 건수가 파일과 다릅니다. 다시 실행해 확인해 주세요.");
    process.exitCode = 1;
    return;
  }
  console.log("[apply] 완료: 파일의 모든 글/블로그 자료가 Supabase에 들어갔습니다.");
}

main().catch((error) => {
  console.error(`\n오류: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
