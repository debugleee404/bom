import Link from "next/link";
import { CardListen } from "@/components/card-listen";
import { displayDate, spokenDate } from "@/lib/date";
import { categoryLabel, regionSummary } from "@/lib/taxonomy";
import type { Post } from "@/lib/types";

/** 목록 카드용 짧은 마감 표기: 2026-12-11 → 마감 12.11, 그 밖의 말은 그대로 둡니다. */
function shortDeadline(deadline: string) {
  const text = deadline.replace(/\s+/g, " ").trim();
  if (!text) return "";
  const iso = text.match(/^(\d{4})[.-](\d{2})[.-](\d{2})/);
  if (iso) return `마감 ${Number(iso[2])}.${Number(iso[3])}`;
  const korean = text.match(/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
  if (korean) return `마감 ${Number(korean[2])}.${Number(korean[3])}`;
  if (/채용\s*시|상시/.test(text)) return "채용 시 마감";
  return text;
}

export function PostCard({ post, heading = "h3" }: { post: Post; heading?: "h2" | "h3" }) {
  const Title = heading;
  const deadline = shortDeadline(post.deadline);
  const posted = displayDate(post.postedAt);
  const summary = [post.company, regionSummary(post.regions), deadline, posted ? `등록 ${posted}` : ""]
    .filter(Boolean)
    .join(" · ");
  const status = post.closed ? "마감" : "모집 중";
  const spoken = [
    post.title,
    status,
    categoryLabel(post.category),
    post.company,
    regionSummary(post.regions),
    deadline,
    posted ? `등록 ${spokenDate(post.postedAt)}` : "",
  ]
    .filter(Boolean)
    .join(". ");

  return (
    <article className={`post-card cat-${post.category} ${post.closed ? "is-closed" : "is-open"}`}>
      <div className="meta">
        <span className={post.closed ? "chip chip-status is-closed" : "chip chip-status is-open"}>
          {status}
        </span>
        <span className={`chip chip-cat-${post.category}`}>{categoryLabel(post.category)}</span>
      </div>
      <Title>
        <Link href={`/posts/${post.id}`}>{post.title}</Link>
      </Title>
      {summary ? <p className="post-summary">{summary}</p> : null}
      <div className="card-actions">
        <Link className="btn btn-sm btn-sun" href={`/posts/${post.id}`} aria-label={`${post.title} 상세 보기`}>
          상세 보기
        </Link>
        <CardListen title={post.title} text={spoken} />
      </div>
    </article>
  );
}
