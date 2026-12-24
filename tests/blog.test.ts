import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import {
  blogHref,
  blogPostMatches,
  filterBlogPosts,
  parseBlogFilter,
  type BlogFilter,
} from "../lib/blog-filter";
import {
  extractNaverPost,
  guessBlogCategory,
  parseNaverPostUrl,
  summaryFromLines,
} from "../lib/blog-import";
import { normalizeDate, parseBlogForm } from "../lib/blog-schema";
import { BLOG_CATEGORIES, BLOG_BOARDS, isBlogCategory } from "../lib/blog-taxonomy";
import type { BlogPost } from "../lib/types";

function blogPost(partial: Partial<BlogPost> & Pick<BlogPost, "id" | "title" | "category">): BlogPost {
  return {
    summary: "",
    body: "",
    author: "봄",
    publishedAt: "2026-11-01",
    sourceUrl: "",
    blogCategory: "봄과함께",
    imported: true,
    ...partial,
  };
}

function filter(partial: Partial<BlogFilter> = {}): BlogFilter {
  return { board: "all", q: "", page: 1, ...partial };
}

const posts = [
  blogPost({ id: "1", title: "장애인연금 확대", category: "welfare", publishedAt: "2026-11-10" }),
  blogPost({
    id: "2",
    title: "연말정산 장애인 공제",
    category: "tax",
    publishedAt: "2026-11-12",
    body: "공제 350만 원",
  }),
  blogPost({ id: "3", title: "톡백 끄는 법", category: "access", publishedAt: "2026-11-11" }),
  blogPost({
    id: "4",
    title: "헬스키퍼 되는 법",
    category: "training",
    publishedAt: "2026-11-09",
    body: "안마사 자격",
  }),
  blogPost({ id: "5", title: "채용 소식", category: "jobs", publishedAt: "2026-11-08" }),
];

test("블로그 분류와 게시판 목록이 짝을 이룬다", () => {
  assert.deepEqual(
    BLOG_BOARDS.map((board) => board.id),
    ["all", ...BLOG_CATEGORIES.map((item) => item.id)],
  );
  assert.equal(isBlogCategory("tax"), true);
  assert.equal(isBlogCategory("notice"), false);
});

test("parseBlogFilter keeps a known board and rejects others", () => {
  const parsed = parseBlogFilter("welfare", { q: "  연금  ", page: "2" });
  assert.deepEqual(parsed, { board: "welfare", q: "연금", page: 2 });
  assert.equal(parseBlogFilter("notice", {}), null);
  const badPage = parseBlogFilter("all", { page: "abc" });
  assert.equal(badPage?.page, 1);
});

test("category filter and keyword search work together", () => {
  const welfare = posts.filter((item) => blogPostMatches(item, filter({ board: "welfare" })));
  assert.deepEqual(welfare.map((item) => item.id), ["1"]);
  const found = posts.filter((item) => blogPostMatches(item, filter({ q: "공제 350" })));
  assert.deepEqual(found.map((item) => item.id), ["2"]);
  const none = posts.filter((item) => blogPostMatches(item, filter({ board: "tax", q: "톡백" })));
  assert.deepEqual(none, []);
});

test("list is newest first, paginated, and clamps the page", () => {
  const first = filterBlogPosts(posts, filter(), 2);
  assert.deepEqual(first.items.map((item) => item.id), ["2", "3"]);
  assert.equal(first.pageCount, 3);
  assert.equal(first.total, 5);
  const last = filterBlogPosts(posts, filter({ page: 9 }), 2);
  assert.equal(last.page, 3);
  assert.deepEqual(last.items.map((item) => item.id), ["5"]);
});

test("blogHref keeps the board, keyword and page", () => {
  assert.equal(blogHref(filter()), "/blog/all");
  assert.equal(blogHref(filter({ board: "tax", q: "공제", page: 3 })), "/blog/tax?q=%EA%B3%B5%EC%A0%9C&page=3");
  assert.equal(blogHref(filter({ board: "welfare", q: "연금" }), { q: "", page: 1 }), "/blog/welfare");
});

test("parseNaverPostUrl reads blog id and log number from real address shapes", () => {
  assert.deepEqual(parseNaverPostUrl("https://m.blog.naver.com/kookjjaing/224496209983"), {
    blogId: "kookjjaing",
    logNo: "224496209983",
  });
  assert.deepEqual(parseNaverPostUrl("https://blog.naver.com/kookjjaing/224496209983?fromRss=true"), {
    blogId: "kookjjaing",
    logNo: "224496209983",
  });
  assert.deepEqual(
    parseNaverPostUrl("https://blog.naver.com/PostView.naver?blogId=kookjjaing&logNo=224496209983"),
    { blogId: "kookjjaing", logNo: "224496209983" },
  );
  assert.deepEqual(parseNaverPostUrl("m.blog.naver.com/kookjjaing/224496209983"), {
    blogId: "kookjjaing",
    logNo: "224496209983",
  });
  assert.equal(parseNaverPostUrl("https://example.com/kookjjaing/224496209983"), null);
  assert.equal(parseNaverPostUrl("https://m.blog.naver.com/kookjjaing/not-a-number"), null);
  assert.equal(parseNaverPostUrl(""), null);
});

test("extractNaverPost keeps readable paragraphs only", () => {
  const html = `<!doctype html><html><head>
    <title>2027년 생계급여 총정리 : 네이버 블로그</title>
    <meta property="article:published_time" content="2026-11-28T20:50:31+09:00" />
    </head><body>
    <div id="wrap"><div id="postViewArea">
      <div class="se-main-container">
        <p class="se-text-paragraph">안녕하세요, 봄커리어입니다.</p>
        <p class="se-text-paragraph">2027년 기준 중위소득이 6.7% 오릅니다.</p>
        <p class="se-text-paragraph">https://example.com/only-link</p>
        <p class="se-text-paragraph">&#39;따옴표&#39;와 &amp; 기호도 살립니다.</p>
        <script>var x = 1;</script>
      </div>
    </div></div>
  </body></html>`;
  const { title, lines } = extractNaverPost(html);
  assert.equal(title, "2027년 생계급여 총정리");
  assert.deepEqual(lines, [
    "안녕하세요, 봄커리어입니다.",
    "2027년 기준 중위소득이 6.7% 오릅니다.",
    "'따옴표'와 & 기호도 살립니다.",
  ]);
  assert.equal(summaryFromLines(lines, title), "2027년 기준 중위소득이 6.7% 오릅니다.");
});

test("guessBlogCategory picks a category from the title", () => {
  assert.equal(guessBlogCategory("2027년 장애인연금 3급 확대"), "welfare");
  assert.equal(guessBlogCategory("연말정산 장애인 공제 총정리"), "tax");
  assert.equal(guessBlogCategory("톡백 끄는 법·켜는 법"), "access");
  assert.equal(guessBlogCategory("2027 국가공무원 장애인 구분모집"), "public");
  assert.equal(guessBlogCategory("2027년 장애인일자리 참여자 모집"), "jobprog");
  assert.equal(guessBlogCategory("근로지원인 신청 방법"), "care");
  assert.equal(guessBlogCategory("시각장애인 일자리, 봄(BOM)에서 찾으세요"), "bom");
  assert.equal(guessBlogCategory("제목만 있는 글"), "jobs");
  assert.equal(isBlogCategory(guessBlogCategory("훈련 과정 안내")), true);
});

test("normalizeDate accepts Korean and dotted dates", () => {
  assert.equal(normalizeDate("2026-11-28"), "2026-11-28");
  assert.equal(normalizeDate("2026.1.7"), "2026-01-07");
  assert.equal(normalizeDate("2026년 11월 3일"), "2026-11-03");
  assert.equal(normalizeDate("2026-13-01"), "");
  assert.equal(normalizeDate(""), "");
});

test("parseBlogForm validates required fields and fills a summary", () => {
  const good = new FormData();
  good.set("title", "새 블로그 자료");
  good.set("category", "welfare");
  good.set("body", "첫 문단은 이렇게 조금 길게 적어 두면 요약으로 쓰입니다.");
  good.set("publishedAt", "2026-11-20");
  good.set("sourceUrl", "https://m.blog.naver.com/kookjjaing/1");
  const ok = parseBlogForm(good);
  assert.ok("post" in ok);
  if ("post" in ok) {
    assert.equal(ok.post.category, "welfare");
    assert.equal(ok.post.publishedAt, "2026-11-20");
    assert.equal(ok.post.summary, "첫 문단은 이렇게 조금 길게 적어 두면 요약으로 쓰입니다.");
    assert.equal(ok.post.imported, false);
  }

  const missing = new FormData();
  missing.set("title", "가");
  missing.set("category", "unknown");
  missing.set("body", "");
  missing.set("sourceUrl", "ftp://wrong");
  const bad = parseBlogForm(missing);
  assert.ok("errors" in bad);
  if ("errors" in bad) {
    assert.ok(bad.errors.title);
    assert.ok(bad.errors.category);
    assert.ok(bad.errors.body);
    assert.ok(bad.errors.sourceUrl);
  }
});

test("seed blog data holds every category and links to the real blog", () => {
  const seed = JSON.parse(fs.readFileSync("data/blog-posts.json", "utf8")) as BlogPost[];
  assert.ok(seed.length >= 20);
  const ids = new Set(seed.map((post) => post.id));
  assert.equal(ids.size, seed.length);
  const categories = new Set(seed.map((post) => post.category));
  for (const item of BLOG_CATEGORIES) {
    assert.equal(categories.has(item.id), true, `분류 ${item.id}에 글이 있어야 합니다.`);
  }
  for (const post of seed) {
    assert.match(post.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(post.body.length > 500, `${post.id} 본문이 너무 짧습니다.`);
    assert.ok(post.title.length >= 2);
    assert.equal(post.sourceUrl.startsWith("https://m.blog.naver.com/kookjjaing/"), true);
  }
});
