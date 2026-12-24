import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell, type Crumb } from "@/components/page-shell";
import { BlogTabs } from "@/components/blog-tabs";
import { BlogFilterForm } from "@/components/blog-filter-form";
import { BlogCard } from "@/components/blog-card";
import { Icon } from "@/components/icons";
import { blogHref, filterBlogPosts, parseBlogFilter } from "@/lib/blog-filter";
import { getBlogPosts } from "@/lib/blog";
import { blogBoardById, blogCategoryLabel, isBlogBoard } from "@/lib/blog-taxonomy";

type BlogBoardProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: BlogBoardProps): Promise<Metadata> {
  const { category } = await params;
  if (!isBlogBoard(category)) return { title: "블로그 자료" };
  const board = blogBoardById(category);
  if (category === "all") {
    return { title: "블로그 자료실", description: board.description };
  }
  return { title: `블로그 자료, ${board.label}`, description: board.description };
}

export default function BlogBoardPage(props: BlogBoardProps) {
  return (
    <Suspense
      fallback={
        <main id="main" tabIndex={-1}>
          <div className="page-banner">
            <div className="wrap">
              <p role="status">블로그 자료를 불러오는 중입니다.</p>
            </div>
          </div>
        </main>
      }
    >
      <BlogBoardView {...props} />
    </Suspense>
  );
}

async function BlogBoardView({ params, searchParams }: BlogBoardProps) {
  const { category } = await params;
  const query = await searchParams;
  const filter = parseBlogFilter(category, query);
  if (!filter) notFound();
  const board = blogBoardById(filter.board);
  const result = filterBlogPosts(await getBlogPosts(), filter);
  const selectedLabel = filter.board === "all" ? "전체" : blogCategoryLabel(filter.board);
  const crumbs: Crumb[] = [
    { href: "/", label: "홈" },
    { href: "/blog/all", label: "블로그 자료실" },
  ];
  if (filter.board !== "all") crumbs.push({ label: selectedLabel });

  return (
    <PageShell
      wide
      backHref="/"
      crumbs={crumbs}
      kicker="블로그 자료실"
      title={filter.board === "all" ? "「세상을 봄」 자료실" : `「세상을 봄」 ${selectedLabel}`}
      lead={`${board.description} 「세상을 봄」에 올린 글을 일취월장에서 읽기 편하게 옮겨 두었습니다.`}
    >
      <BlogTabs filter={filter} />
      <BlogFilterForm filter={filter} />
      <div className="result-bar">
        <p id="result-count" className="result-count" tabIndex={-1} role="status">
          <span className="result-total">
            블로그 자료 <strong>{result.total}건</strong>
          </span>
          <span className="result-page">
            {result.page} / {result.pageCount} 페이지
          </span>
        </p>
      </div>
      {result.items.length > 0 ? (
        <ul className="post-list">
          {result.items.map((post) => (
            <li key={post.id}>
              <BlogCard post={post} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <Icon name="sprout" />
          <p>조건에 맞는 블로그 자료가 없습니다.</p>
          <p>검색어를 바꾸거나 분류를 전체로 바꿔 보세요.</p>
          <Link className="btn" href={blogHref({ ...filter, q: "", page: 1, board: "all" })}>
            전체 자료 보기
          </Link>
        </div>
      )}
      {result.pageCount > 1 ? (
        <nav className="pager" aria-label="페이지">
          <ul>
            {result.page > 1 ? (
              <li>
                <Link href={blogHref(filter, { page: result.page - 1 })}>이전 페이지</Link>
              </li>
            ) : null}
            <li>
              <span>
                {result.page} / {result.pageCount}
              </span>
            </li>
            {result.page < result.pageCount ? (
              <li>
                <Link href={blogHref(filter, { page: result.page + 1 })}>다음 페이지</Link>
              </li>
            ) : null}
          </ul>
        </nav>
      ) : null}
      <p className="quiet">
        글은 「세상을 봄」 블로그에 올린 것을 그대로 옮겨 왔습니다. 더 최신 내용은 글마다 있는 원문
        보기로 확인해 주세요.
      </p>
    </PageShell>
  );
}
