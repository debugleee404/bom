import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { PostTools } from "@/components/post-tools";
import { loadBlogPosts, getBlogPosts } from "@/lib/blog";
import { blogCategoryLabel } from "@/lib/blog-taxonomy";

type BlogPostProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const post = (await loadBlogPosts()).find((item) => item.id === id);
  if (!post) return { title: "블로그 자료를 찾지 못했습니다" };
  return {
    title: post.title,
    description: post.summary || `${blogCategoryLabel(post.category)} 블로그 자료`,
  };
}

export default function BlogPostPage(props: BlogPostProps) {
  return (
    <Suspense
      fallback={
        <main id="main" tabIndex={-1}>
          <div className="wrap-narrow">
            <p role="status">블로그 자료를 불러오는 중입니다.</p>
          </div>
        </main>
      }
    >
      <BlogPostView {...props} />
    </Suspense>
  );
}

async function BlogPostView({ params }: BlogPostProps) {
  const { id } = await params;
  const post = (await getBlogPosts()).find((item) => item.id === id);
  if (!post) notFound();
  const paragraphs = post.body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <PageShell
      backHref={`/blog/${post.category}`}
      crumbs={[
        { href: "/", label: "홈" },
        { href: "/blog/all", label: "블로그 자료실" },
        { href: `/blog/${post.category}`, label: blogCategoryLabel(post.category) },
      ]}
      kicker="블로그 자료"
      title={post.title}
    >
      <div className="meta">
        <span className={`chip chip-cat-${post.category}`}>{blogCategoryLabel(post.category)}</span>
        <span className="chip">올린 날 {post.publishedAt}</span>
        {post.blogCategory ? <span className="chip">블로그 분류 {post.blogCategory}</span> : null}
      </div>
      <PostTools title={post.title} />
      {post.summary ? (
        <div className="detail-card">
          <h2>한 줄 요약</h2>
          <p className="prose">{post.summary}</p>
        </div>
      ) : null}
      <div className="detail-card">
        <h2>글 내용</h2>
        <div className="blog-body">
          {paragraphs.map((line, index) => (
            <p key={`${index}-${line.slice(0, 12)}`}>{line}</p>
          ))}
        </div>
      </div>
      <div className="detail-card">
        <h2>원문과 이어 보기</h2>
        <div className="contact-list">
          {post.sourceUrl ? (
            <a className="btn btn-primary" href={post.sourceUrl} target="_blank" rel="noopener noreferrer">
              네이버 블로그 원문 보기 (새 창)
            </a>
          ) : null}
          <Link className="btn" href={`/blog/${post.category}`}>
            {blogCategoryLabel(post.category)} 자료 더 보기
          </Link>
          <Link className="btn" href="/blog/all">
            블로그 자료 전체 보기
          </Link>
        </div>
        <p className="quiet">
          이 글은 네이버 블로그 「세상을 봄」에 올린 글을 일취월장에서 읽기 편하게 옮긴 것입니다. 글 안의
          안내나 주소 가운데 지금은 달라진 것이 있을 수 있으니, 확인이 필요하면 원문을 함께 보아
          주세요. {post.author ? `쓴 사람: ${post.author}.` : ""}
        </p>
      </div>
    </PageShell>
  );
}
