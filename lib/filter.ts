import {
  categoryLabel,
  disabilityLabel,
  isBoard,
  isDisability,
  isJobKind,
  isRegion,
  isRole,
  jobGroupLabel,
  regionLabel,
  roleGroup,
  roleLabel,
  type BoardId,
  type DisabilityId,
  type JobKindId,
  type RegionId,
  type RoleId,
} from "@/lib/taxonomy";
import type { Post } from "@/lib/types";

export const PAGE_SIZE = 10;

export type SortId = "" | "deadline";

export type AppliedFilter = {
  board: BoardId;
  /** 공고 종류(채용공고·공공기관·직업훈련·복지). 비어 있으면 모두 봅니다. */
  kind: JobKindId | "";
  q: string;
  disability: DisabilityId | "";
  region: RegionId | "";
  role: RoleId | "";
  hideClosed: boolean;
  page: number;
  /** 비어 있으면 최신순, "deadline"이면 마감 임박순입니다. */
  sort?: SortId;
};

export type PageResult = {
  items: Post[];
  total: number;
  page: number;
  pageCount: number;
  pageSize: number;
};

type SearchParams = Record<string, string | string[] | undefined>;

function one(params: SearchParams, key: string) {
  const value = params[key];
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export function parseFilter(board: string, params: SearchParams): AppliedFilter | null {
  // 예전 주소(/board/public 등)는 전체 게시판의 공고 종류 조건으로 넘깁니다.
  const legacyKind = !isBoard(board) && isJobKind(board) ? board : "";
  if (!isBoard(board) && !legacyKind) return null;
  const disabilityValue = one(params, "disability");
  const regionValue = one(params, "region");
  const roleValue = one(params, "role");
  const kindValue = legacyKind || one(params, "kind");
  const pageValue = Number.parseInt(one(params, "page"), 10);
  return {
    board: legacyKind ? "all" : (board as BoardId),
    kind: kindValue && isJobKind(kindValue) ? kindValue : "",
    q: one(params, "q").trim(),
    disability:
      disabilityValue && isDisability(disabilityValue) && disabilityValue !== "all"
        ? disabilityValue
        : "",
    region: regionValue && isRegion(regionValue) ? regionValue : "",
    role: roleValue && isRole(roleValue) ? roleValue : "",
    hideClosed: one(params, "hideClosed") === "1",
    page: Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1,
    sort: one(params, "sort") === "deadline" ? "deadline" : "",
  };
}

export function comparePosts(a: Post, b: Post) {
  if (a.postedAt !== b.postedAt) return a.postedAt < b.postedAt ? 1 : -1;
  const aNumber = Number(a.id);
  const bNumber = Number(b.id);
  if (Number.isFinite(aNumber) && Number.isFinite(bNumber) && aNumber !== bNumber) {
    return bNumber - aNumber;
  }
  return a.id < b.id ? 1 : -1;
}

/** 마감일 문자열을 날짜 숫자로 바꿉니다. 알 수 없으면 맨 뒤로 보냅니다. */
function deadlineTime(value: string): number {
  const text = value.trim();
  if (!text) return Number.POSITIVE_INFINITY;
  const matched = text.match(/(\d{4})[.\-/년]\s*(\d{1,2})[.\-/월]\s*(\d{1,2})/);
  if (!matched) return Number.POSITIVE_INFINITY;
  return Date.UTC(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3]));
}

export function compareDeadline(a: Post, b: Post) {
  const today = startOfTodayUtc();
  const aRank = deadlineRank(a, today);
  const bRank = deadlineRank(b, today);
  if (aRank.group !== bRank.group) return aRank.group - bRank.group;
  if (aRank.time !== bRank.time) return aRank.time < bRank.time ? -1 : 1;
  return comparePosts(a, b);
}

function startOfTodayUtc() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

/**
 * 마감 임박순에서 보여 줄 차례를 정합니다.
 * 1: 아직 남은 마감일(가까운 순), 2: 마감일 없음(상시·채용 시), 3: 이미 지난 마감일과 마감 글.
 */
function deadlineRank(post: Post, today: number) {
  const time = deadlineTime(post.deadline);
  if (post.closed) return { group: 3, time };
  if (time === Number.POSITIVE_INFINITY) return { group: 2, time };
  if (time < today) return { group: 3, time };
  return { group: 1, time };
}

export function haystack(post: Post) {
  return [
    post.title,
    post.company,
    post.location,
    post.body,
    post.salary,
    post.deadline,
    post.phone,
    post.email,
    categoryLabel(post.category),
    post.category === "notice" ? "공지사항" : jobGroupLabel(roleGroup(post.role)),
    roleLabel(post.role),
    ...post.disabilities.map(disabilityLabel),
    ...post.regions.map(regionLabel),
    post.closed ? "마감" : "모집 중",
  ]
    .join("\n")
    .toLowerCase();
}

export function postMatches(post: Post, filter: AppliedFilter) {
  if (filter.board === "notice") {
    if (post.category !== "notice") return false;
  } else {
    if (post.category === "notice") return false;
    if (filter.board !== "all" && roleGroup(post.role) !== filter.board) return false;
  }
  if (filter.kind && post.category !== filter.kind) return false;
  if (filter.hideClosed && post.closed) return false;
  if (filter.disability) {
    const matchesType =
      post.disabilities.includes(filter.disability) || post.disabilities.includes("all");
    if (!matchesType) return false;
  }
  if (filter.region === "nationwide") {
    if (!post.regions.includes("nationwide")) return false;
  } else if (filter.region) {
    const matchesRegion =
      post.regions.includes(filter.region) || post.regions.includes("nationwide");
    if (!matchesRegion) return false;
  }
  if (filter.role && post.role !== filter.role) return false;
  if (filter.q) {
    const text = haystack(post);
    const tokens = filter.q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.every((token) => text.includes(token))) return false;
  }
  return true;
}

export function filterPosts(posts: Post[], filter: AppliedFilter, pageSize = PAGE_SIZE): PageResult {
  const filtered = posts
    .filter((post) => postMatches(post, filter))
    .sort(filter.sort === "deadline" ? compareDeadline : comparePosts);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(filter.page, pageCount);
  const start = (page - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    page,
    pageCount,
    pageSize,
  };
}

export function boardHref(filter: AppliedFilter, overrides: Partial<AppliedFilter> = {}) {
  const next = { ...filter, ...overrides };
  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  if (next.kind) params.set("kind", next.kind);
  if (next.disability) params.set("disability", next.disability);
  if (next.region) params.set("region", next.region);
  if (next.role) params.set("role", next.role);
  if (next.hideClosed) params.set("hideClosed", "1");
  if (next.sort === "deadline") params.set("sort", "deadline");
  if (next.page > 1) params.set("page", String(next.page));
  const query = params.toString();
  const path = `/board/${next.board}`;
  return query ? `${path}?${query}` : path;
}

export function boardHeading(filter: AppliedFilter) {
  if (filter.board === "notice") return "공지사항";
  return "일자리 찾기";
}
