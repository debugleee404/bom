import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { boardHref, filterPosts, parseFilter, postMatches, type AppliedFilter } from "../lib/filter";
import { JOB_GROUPS, roleGroup } from "../lib/taxonomy";
import type { Post } from "../lib/types";

function post(partial: Partial<Post> & Pick<Post, "id" | "title" | "category">): Post {
  return {
    company: "",
    location: "",
    regions: ["seoul"],
    disabilities: ["all"],
    role: "general",
    salary: "",
    deadline: "",
    closed: false,
    phone: "",
    email: "",
    url: "",
    author: "",
    postedAt: "2026-11-01",
    imported: false,
    body: "",
    ...partial,
  };
}

function filter(partial: Partial<AppliedFilter> = {}): AppliedFilter {
  return {
    board: "all",
    kind: "",
    q: "",
    disability: "",
    region: "",
    role: "",
    hideClosed: false,
    page: 1,
    ...partial,
  };
}

const posts = [
  post({ id: "1", title: "시각 안마", category: "jobs", role: "massage", disabilities: ["visual"], regions: ["seoul"] }),
  post({ id: "2", title: "청각 상담", category: "jobs", role: "counseling", disabilities: ["hearing"], regions: ["busan"], body: "수어 상담" }),
  post({ id: "3", title: "일반 사무", category: "jobs", role: "office", disabilities: ["all"], regions: ["nationwide"] }),
  post({ id: "4", title: "마감된 복지", category: "welfare", role: "general", closed: true, regions: ["gyeonggi"], postedAt: "2026-10-01" }),
  post({ id: "5", title: "훈련생 모집", category: "training", role: "general", regions: ["remote"], body: "바리스타 훈련" }),
];

test("disability filter keeps matching types and unrestricted posts", () => {
  const visual = posts.filter((item) => postMatches(item, filter({ disability: "visual" }))).map((item) => item.id);
  assert.deepEqual(visual.sort(), ["1", "3", "4", "5"]);
  const hearing = posts.filter((item) => postMatches(item, filter({ disability: "hearing" }))).map((item) => item.id);
  assert.deepEqual(hearing.sort(), ["2", "3", "4", "5"]);
});

test("region filter includes nationwide posts and can show nationwide only", () => {
  const seoul = posts.filter((item) => postMatches(item, filter({ region: "seoul" }))).map((item) => item.id);
  assert.deepEqual(seoul.sort(), ["1", "3"]);
  const nationwide = posts.filter((item) => postMatches(item, filter({ region: "nationwide" }))).map((item) => item.id);
  assert.deepEqual(nationwide, ["3"]);
});

test("전체 excludes notices", () => {
  const withNotice = [
    ...posts,
    post({ id: "9", title: "공지", category: "notice" }),
  ];
  const ids = withNotice.filter((item) => postMatches(item, filter({ board: "all" }))).map((item) => item.id);
  assert.equal(ids.includes("9"), false);
  assert.equal(ids.includes("1"), true);
  const noticeIds = withNotice.filter((item) => postMatches(item, filter({ board: "notice" }))).map((item) => item.id);
  assert.deepEqual(noticeIds, ["9"]);
});

test("직군 게시판은 직무를 직군으로 묶어 보여 준다", () => {
  assert.deepEqual(roleGroup("massage"), "massage");
  assert.deepEqual(roleGroup("counseling"), "care");
  assert.deepEqual(roleGroup("braille"), "office");
  assert.deepEqual(roleGroup("barista"), "service");
  assert.deepEqual(roleGroup("arts"), "education");
  assert.deepEqual(roleGroup("general"), "etc");

  const massage = posts.filter((item) => postMatches(item, filter({ board: "massage" }))).map((item) => item.id);
  assert.deepEqual(massage, ["1"]);
  const care = posts.filter((item) => postMatches(item, filter({ board: "care" }))).map((item) => item.id);
  assert.deepEqual(care, ["2"]);
  const office = posts.filter((item) => postMatches(item, filter({ board: "office" }))).map((item) => item.id);
  assert.deepEqual(office, ["3"]);
  for (const group of JOB_GROUPS) {
    assert.equal(typeof group.label, "string");
    assert.ok(group.label.length > 0);
  }
});

test("keyword requires every word and 공고 종류 filter hides other kinds", () => {
  const found = posts.filter((item) => postMatches(item, filter({ q: "바리스타 훈련" }))).map((item) => item.id);
  assert.deepEqual(found, ["5"]);
  const welfare = posts.filter((item) => postMatches(item, filter({ kind: "welfare" }))).map((item) => item.id);
  assert.deepEqual(welfare, ["4"]);
  const jobs = posts.filter((item) => postMatches(item, filter({ board: "office", kind: "jobs" }))).map((item) => item.id);
  assert.deepEqual(jobs, ["3"]);
});

test("예전 게시판 주소는 전체 게시판의 공고 종류로 이어진다", () => {
  const legacy = parseFilter("public", { kind: "welfare", q: " 연금 " });
  assert.deepEqual(legacy, {
    board: "all",
    kind: "public",
    q: "연금",
    disability: "",
    region: "",
    role: "",
    hideClosed: false,
    page: 1,
    sort: "",
  });
  const board = parseFilter("massage", {});
  assert.equal(board?.board, "massage");
  assert.equal(parseFilter("notice", {})?.board, "notice");
  assert.equal(parseFilter("없는게시판", {}), null);
  assert.equal(boardHref(filter({ board: "care", kind: "jobs" }), { page: 2 }), "/board/care?kind=jobs&page=2");
});

test("hideClosed and pagination", () => {
  const open = filterPosts(posts, filter({ hideClosed: true }));
  assert.equal(open.items.some((item) => item.closed), false);
  const paged = filterPosts(posts, filter({ page: 2 }), 2);
  assert.equal(paged.page, 2);
  assert.equal(paged.items.length, 2);
  assert.equal(paged.total, 5);
});

test("seed posts cover the boards and leave activity programs out", () => {
  const seed = JSON.parse(fs.readFileSync("data/posts.json", "utf8")) as Post[];
  const categories = new Set(seed.map((item) => item.category));
  for (const id of ["jobs", "public", "training", "welfare", "notice"]) {
    assert.equal(categories.has(id as Post["category"]), true);
  }
  assert.equal([...categories].some((id) => id.includes("activity") || id.includes("program")), false);
  assert.equal(seed.some((item) => item.title.includes("활동 프로그램")), false);
  assert.ok(seed.length > 400);
  const visualOnly = seed.filter((item) => item.disabilities.length === 1 && item.disabilities[0] === "visual");
  const openEnded = seed.filter((item) => item.disabilities.includes("all"));
  assert.ok(visualOnly.length > 50);
  assert.ok(openEnded.length > 50);
});

test("직군 게시판마다 볼 공고가 있다", () => {
  const seed = JSON.parse(fs.readFileSync("data/posts.json", "utf8")) as Post[];
  for (const group of JOB_GROUPS) {
    const count = seed.filter((item) => item.category !== "notice" && postMatches(item, filter({ board: group.id }))).length;
    assert.ok(count > 0, `${group.label} 게시판에 공고가 있어야 합니다.`);
  }
});
