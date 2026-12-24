import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell, type Crumb } from "@/components/page-shell";
import { BoardTabs } from "@/components/board-tabs";
import { FilterForm } from "@/components/filter-form";
import { Icon } from "@/components/icons";
import { PostCard } from "@/components/post-card";
import { boardHref, filterPosts, parseFilter } from "@/lib/filter";
import { getPosts } from "@/lib/posts";
import { boardById, categoryLabel, isBoard, isJobKind } from "@/lib/taxonomy";

type BoardProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: BoardProps): Promise<Metadata> {
  const { category } = await params;
  if (!isBoard(category)) {
    // 예전 주소: 그 공고 종류만 모아 보여 줍니다.
    if (isJobKind(category)) {
      return { title: `${categoryLabel(category)} 공고`, description: "공고 종류로 걸러 본 일자리 목록입니다." };
    }
    return { title: "게시판" };
  }
  if (category === "notice") return { title: "공지사항", description: boardById("notice").description };
  if (category === "all") return { title: "일자리 찾기", description: boardById("all").description };
  return { title: `일자리 찾기, ${boardById(category).label}`, description: boardById(category).description };
}
export default function BoardPage(props: BoardProps) {
  return (
    <Suspense
      fallback={
        <main id="main" tabIndex={-1}>
          <div className="page-banner">
            <div className="wrap">
              <p role="status">글을 불러오는 중입니다.</p>
            </div>
          </div>
        </main>
      }
    >
      <BoardView {...props} />
    </Suspense>
  );
}

async function BoardView({ params, searchParams }: BoardProps) {
  const { category } = await params;
  const query = await searchParams;
  const filter = parseFilter(category, query);
  if (!filter) notFound();
  const board = boardById(filter.board);
  const result = filterPosts(await getPosts(), filter);
  const isNotice = filter.board === "notice";
  const selectedLabel = isNotice ? "공지사항" : board.label;
  const title = isNotice ? "공지사항" : filter.board === "all" ? "일자리 찾기" : `${selectedLabel} 일자리`;
  const lead = isNotice
    ? board.description
    : filter.board === "all"
      ? "안마·헬스키퍼부터 사무·행정, 사회복지까지 직군별로 모았습니다. 공개된 채용·공공·훈련·복지 공고를 한곳에서 찾아보세요."
      : `${board.description} 일자리 중개와 지원 도움 서비스는 준비하고 있습니다.`;
  const crumbs: Crumb[] = isNotice
    ? [{ href: "/", label: "홈" }, { label: "공지사항" }]
    : [{ href: "/", label: "홈" }, { href: "/board/all", label: "일자리 찾기" }];
  if (!isNotice && filter.board !== "all") crumbs.push({ label: selectedLabel });
  return (
    <PageShell
      wide
      backHref={isNotice ? "/" : "/board/all"}
      crumbs={crumbs}
      kicker={isNotice ? "안내" : "일자리 찾기"}
      title={title}
      lead={lead}
    >
        {!isNotice ? <BoardTabs filter={filter} /> : null}
        <FilterForm filter={filter} notice={isNotice} />
        <div className="result-bar">
          <p id="result-count" className="result-count" tabIndex={-1} role="status">
            <span className="result-total">
              {isNotice ? "공지" : "전체 공고"} <strong>{result.total}건</strong>
            </span>
            <span className="result-page">
              {result.page} / {result.pageCount} 페이지
            </span>
          </p>
          {isNotice ? null : (
            <div className="result-controls">
            <p className="control-label" id="sort-label">
              정렬
            </p>
            <ul className="sort-links" aria-labelledby="sort-label">
              <li>
                <Link
                  href={boardHref(filter, { sort: "", page: 1 })}
                  aria-current={filter.sort === "deadline" ? undefined : "true"}
                >
                  최신순
                </Link>
              </li>
              <li>
                <Link
                  href={boardHref(filter, { sort: "deadline", page: 1 })}
                  aria-current={filter.sort === "deadline" ? "true" : undefined}
                >
                  마감 임박순
                </Link>
              </li>
            </ul>
            </div>
          )}
        </div>
        {result.items.length > 0 ? (
          <ul className="post-list">
            {result.items.map((post) => (
              <li key={post.id}>
                <PostCard post={post} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <Icon name="sprout" />
            <p>조건에 맞는 글이 없습니다.</p>
            <p>검색어를 바꾸거나 필터를 지워 보세요.</p>
              <Link
              className="btn"
              href={boardHref({
                ...filter,
                q: "",
                disability: "",
                region: "",
                role: "",
                hideClosed: false,
                page: 1,
              })}
            >
              조건 지우기
            </Link>
          </div>
        )}
        {result.pageCount > 1 ? (
          <nav className="pager" aria-label="페이지">
            <ul>
              {result.page > 1 ? (
                <li>
                  <Link href={boardHref(filter, { page: result.page - 1 })}>이전 페이지</Link>
                </li>
              ) : null}
              <li>
                <span>
                  {result.page} / {result.pageCount}
                </span>
              </li>
              {result.page < result.pageCount ? (
                <li>
                  <Link href={boardHref(filter, { page: result.page + 1 })}>다음 페이지</Link>
                </li>
              ) : null}
            </ul>
          </nav>
        ) : null}
        {isNotice ? (
          <p className="quiet">
            <Link href="/board/all">일자리 찾기로 이동</Link>
          </p>
        ) : null}
    </PageShell>
  );
}
