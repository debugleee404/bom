import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { PostTools } from "@/components/post-tools";
import { displayDate } from "@/lib/date";
import { getPosts, loadPosts } from "@/lib/posts";
import {
  categoryLabel,
  disabilitySummary,
  jobGroupLabel,
  regionSummary,
  roleGroup,
  roleLabel,
} from "@/lib/taxonomy";

type PostProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: PostProps): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const post = (await loadPosts()).find((item) => item.id === id);
  if (!post) return { title: "글을 찾지 못했습니다" };
  return {
    title: post.title,
    description: `${categoryLabel(post.category)}. ${post.company || "기관 정보 없음"}. ${post.closed ? "마감" : "모집 중"}.`,
  };
}

export default function PostPage(props: PostProps) {
  return (
    <Suspense
      fallback={
        <main id="main" tabIndex={-1}>
          <div className="wrap-narrow">
            <p role="status">글을 불러오는 중입니다.</p>
          </div>
        </main>
      }
    >
      <PostView {...props} />
    </Suspense>
  );
}

async function PostView({ params }: PostProps) {
  const { id } = await params;
  const post = (await getPosts()).find((item) => item.id === id);
  if (!post) notFound();
  const phoneHref = post.phone.replace(/[^\d+]/g, "");
  const isNotice = post.category === "notice";
  const groupLabel = isNotice ? "공지사항" : jobGroupLabel(roleGroup(post.role));
  const listHref = isNotice ? "/board/notice" : `/board/${roleGroup(post.role)}`;

  return (
    <PageShell
      backHref={listHref}
      crumbs={
        isNotice
          ? [{ href: "/", label: "홈" }, { href: "/board/notice", label: "공지사항" }]
          : [
              { href: "/", label: "홈" },
              { href: "/board/all", label: "일자리 찾기" },
              { label: groupLabel },
            ]
      }
      kicker={categoryLabel(post.category)}
      title={post.title}
    >
        <div className="meta">
          <span className={post.closed ? "chip chip-closed" : "chip chip-open"}>
            {post.closed ? "마감" : "모집 중"}
          </span>
          {post.postedAt ? <span className="chip">등록 {displayDate(post.postedAt)}</span> : null}
        </div>
        <PostTools title={post.title} />
        <div className="detail-card">
          <h2>기본 정보</h2>
          <dl>
            <div>
              <dt>공고 종류</dt>
              <dd>{categoryLabel(post.category)}</dd>
            </div>
            {isNotice ? null : (
              <div>
                <dt>직군</dt>
                <dd>{groupLabel}</dd>
              </div>
            )}
            <div>
              <dt>직무</dt>
              <dd>{roleLabel(post.role)}</dd>
            </div>
            <div>
              <dt>장애 유형</dt>
              <dd>{disabilitySummary(post.disabilities)}</dd>
            </div>
            <div>
              <dt>지역</dt>
              <dd>{regionSummary(post.regions)}</dd>
            </div>
            {post.company ? (
              <div>
                <dt>기관</dt>
                <dd>{post.company}</dd>
              </div>
            ) : null}
            {post.location ? (
              <div>
                <dt>근무지</dt>
                <dd>{post.location}</dd>
              </div>
            ) : null}
            {post.salary ? (
              <div>
                <dt>급여</dt>
                <dd>{post.salary}</dd>
              </div>
            ) : null}
            {post.deadline ? (
              <div>
                <dt>마감</dt>
                <dd>{post.deadline}</dd>
              </div>
            ) : null}
            {post.author ? (
              <div>
                <dt>작성</dt>
                <dd>{post.author}</dd>
              </div>
            ) : null}
            <div>
              <dt>등록일</dt>
              <dd>{displayDate(post.postedAt)}</dd>
            </div>
          </dl>
        </div>
        <div className="detail-card">
          <h2>상세 내용</h2>
          <div className="prose">{post.body}</div>
          {post.imported ? (
            <p className="quiet">이 글은 기존 게시판에 공개되어 있던 정보를 옮겨 온 것입니다.</p>
          ) : null}
        </div>
        <div className="detail-card">
          <h2>문의와 원문</h2>
          <div className="contact-list">
            {phoneHref ? (
              <a className="btn btn-primary" href={`tel:${phoneHref}`}>
                전화 {post.phone}
              </a>
            ) : null}
            {post.email ? (
              <a className="btn" href={`mailto:${post.email}`}>
                이메일 {post.email}
              </a>
            ) : null}
            {post.url ? (
              <a className="btn" href={post.url} target="_blank" rel="noopener noreferrer">
                원문 공고 보기 (새 창)
              </a>
            ) : (
              <p>원문 링크가 없습니다. 모집 기관에 문의해 주세요.</p>
            )}
          </div>
          <p>
            일취월장은 채용을 직접 중개하지 않습니다. 일자리 중개와 지원 도움 서비스는 준비하고 있습니다.
            지원 전에 원문과 담당 기관에서 내용을 다시 확인해 주세요.
          </p>
          <p>
            <Link href={listHref}>{groupLabel} 목록으로</Link>
          </p>
        </div>
    </PageShell>
  );
}
