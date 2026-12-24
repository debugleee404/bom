import Link from "next/link";
import { Icon } from "@/components/icons";
import { blogHref, type BlogFilter } from "@/lib/blog-filter";

export function BlogFilterForm({ filter }: { filter: BlogFilter }) {
  return (
    <form
      className="filter-panel"
      method="get"
      action={`/blog/${filter.board}`}
      aria-labelledby="blog-filter-heading"
      aria-describedby="blog-filter-help"
    >
      <h2 id="blog-filter-heading" className="sr-only">
        블로그 자료 찾기
      </h2>
      <div className="search-row search-row-simple">
        <div className="field field-q">
          <label htmlFor="q">검색어</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filter.q}
            placeholder="예: 연금, 연말정산, 톡백"
          />
        </div>
        <button className="btn btn-sun" type="submit">
          검색하기
        </button>
      </div>

      <div className="notice-banner" id="blog-filter-help">
        <Icon name="check" />
        <p>
          「세상을 봄」 블로그에 올린 글을 읽기 편하게 옮겨 두었습니다. 더 최신 내용은 글마다 있는 원문
          보기로 확인해 주세요.
        </p>
      </div>

      {filter.q ? (
        <div className="active-filters">
          <p className="active-label">고른 조건</p>
          <Link className="chip" href={blogHref(filter, { q: "", page: 1 })}>
            검색어: {filter.q}
            <span className="chip-x" aria-hidden="true">
              ×
            </span>
            <span className="sr-only"> 조건 지우기</span>
          </Link>
          <Link className="clear-all" href={blogHref({ ...filter, q: "", page: 1 })}>
            조건 모두 지우기
          </Link>
        </div>
      ) : null}
    </form>
  );
}
