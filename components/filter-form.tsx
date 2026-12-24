import Link from "next/link";
import { Icon } from "@/components/icons";
import { boardHref, type AppliedFilter } from "@/lib/filter";
import {
  CATEGORIES,
  DISABILITIES,
  REGIONS,
  ROLES,
  categoryLabel,
  disabilityLabel,
  regionLabel,
  roleLabel,
} from "@/lib/taxonomy";

export function FilterForm({ filter, notice = false }: { filter: AppliedFilter; notice?: boolean }) {
  const detailCount = (filter.kind ? 1 : 0) + (filter.role ? 1 : 0) + (filter.hideClosed ? 1 : 0);
  const detailOpen = detailCount > 0;
  const hasActive = notice
    ? Boolean(filter.q)
    : Boolean(filter.q) ||
      Boolean(filter.kind) ||
      Boolean(filter.disability) ||
      Boolean(filter.region) ||
      Boolean(filter.role) ||
      filter.hideClosed;
  const clearHref = boardHref(filter, {
    q: "",
    kind: "",
    disability: "",
    region: "",
    role: "",
    hideClosed: false,
    page: 1,
  });

  return (
    <form
      className="filter-panel"
      method="get"
      action={`/board/${filter.board}`}
      aria-labelledby="filter-heading"
      aria-describedby="filter-help"
    >
      <h2 id="filter-heading" className="sr-only">
        공고 찾기
      </h2>
      {filter.sort === "deadline" ? <input type="hidden" name="sort" value="deadline" /> : null}

      <div className={notice ? "search-row search-row-simple" : "search-row"}>
        {notice ? null : (
          <>
            <div className="field">
              <label htmlFor="disability">장애 유형</label>
              <select id="disability" name="disability" defaultValue={filter.disability}>
                <option value="">전체 보기</option>
                {DISABILITIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="region">지역</label>
              <select id="region" name="region" defaultValue={filter.region}>
                <option value="">전체 지역</option>
                {REGIONS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className="field field-q">
          <label htmlFor="q">검색어</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={filter.q}
            placeholder={notice ? "예: 원문, 이용 안내" : "예: 안마, 사무보조, 수원"}
          />
        </div>

        <button className="btn btn-sun" type="submit">
          검색하기
        </button>
      </div>

      <div className="notice-banner" id="filter-help">
        <Icon name="check" />
        <p>
          {notice
            ? "일취월장을 이용하는 데 필요한 안내를 모았습니다. 궁금한 점은 문의 페이지로 알려 주세요."
            : "일취월장은 공개된 채용·지원 정보를 모아 보여 드립니다. 채용을 직접 중개하지 않으며, 일자리 중개와 지원 도움 서비스는 준비하고 있습니다. 지원 전에 원문에서 마감일과 조건을 다시 확인해 주세요."}
        </p>
      </div>

      {notice ? null : (
        <details className="more-filters" open={detailOpen}>
        <summary>
          세부 조건{detailCount > 0 ? ` — ${detailCount}개 적용 중` : " — 공고 종류, 직무, 마감 글"}
        </summary>
        <div className="filter-grid">
          <div className="field">
            <label htmlFor="kind">공고 종류</label>
            <select id="kind" name="kind" defaultValue={filter.kind}>
              <option value="">전체 종류</option>
              {CATEGORIES.filter((item) => item.id !== "notice").map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="role">직무</label>
            <select id="role" name="role" defaultValue={filter.role}>
              <option value="">전체 직무</option>
              {ROLES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field span-2">
            <label className="check-line" htmlFor="hideClosed">
              <input
                id="hideClosed"
                name="hideClosed"
                type="checkbox"
                value="1"
                defaultChecked={filter.hideClosed}
              />
              마감된 글 숨기기
            </label>
          </div>
        </div>
        <p className="help">
          장애 유형을 고르면 그 유형으로 적힌 글과 유형 제한이 없는 글이 함께 나옵니다. 전국 공고는
          어느 지역을 골라도 함께 나옵니다.
        </p>
      </details>
      )}

      {hasActive ? (
        <div className="active-filters">
          <p className="active-label">고른 조건</p>
          {filter.q ? (
            <Link className="chip" href={boardHref(filter, { q: "", page: 1 })}>
              검색어: {filter.q}
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          {filter.kind ? (
            <Link className="chip" href={boardHref(filter, { kind: "", page: 1 })}>
              공고 종류: {categoryLabel(filter.kind)}
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          {filter.disability ? (
            <Link className="chip" href={boardHref(filter, { disability: "", page: 1 })}>
              장애 유형: {disabilityLabel(filter.disability)}
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          {filter.region ? (
            <Link className="chip" href={boardHref(filter, { region: "", page: 1 })}>
              지역: {regionLabel(filter.region)}
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          {filter.role ? (
            <Link className="chip" href={boardHref(filter, { role: "", page: 1 })}>
              직무: {roleLabel(filter.role)}
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          {filter.hideClosed ? (
            <Link className="chip" href={boardHref(filter, { hideClosed: false, page: 1 })}>
              마감된 글 숨김
              <span className="chip-x" aria-hidden="true">
                ×
              </span>
              <span className="sr-only"> 조건 지우기</span>
            </Link>
          ) : null}
          <Link className="clear-all" href={clearHref}>
            조건 모두 지우기
          </Link>
        </div>
      ) : null}
    </form>
  );
}
