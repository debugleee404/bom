import Link from "next/link";
import { CardListen } from "@/components/card-listen";
import { blogCategoryLabel } from "@/lib/blog-taxonomy";
import type { BlogPost } from "@/lib/types";

/** 목록 카드에서는 요약을 짧게 보여 주고, 전문은 상세에서 읽습니다. */
function shortSummary(text: string, limit = 90) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit).trimEnd()}…` : clean;
}

export function BlogCard({ post }: { post: BlogPost }) {
  const category = blogCategoryLabel(post.category);
  const summary = shortSummary(post.summary || "");
  const spoken = [post.title, category, post.publishedAt, summary].filter(Boolean).join(". ");

  return (
    <article className={`post-card cat-${post.category}`}>
      <div className="meta">
        <span className={`chip chip-cat-${post.category}`}>{category}</span>
        <span className="chip">{post.publishedAt}</span>
      </div>
      <h3>
        <Link href={`/blog/post/${post.id}`}>{post.title}</Link>
      </h3>
      {summary ? <p className="post-summary">{summary}</p> : null}
      <div className="card-actions">
        <Link
          className="btn btn-sm btn-sun"
          href={`/blog/post/${post.id}`}
          aria-label={`${post.title} 상세 보기`}
        >
          상세 보기
        </Link>
        <CardListen title={post.title} text={spoken} />
      </div>
    </article>
  );
}
