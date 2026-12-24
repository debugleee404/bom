/**
 * 일취월장 분류
 * - JOB_GROUPS: 직군. 첫 화면 바로가기와 게시판 탭이 이 기준으로 나뉩니다.
 * - CATEGORIES: 공고 종류. 직군 안에서 다시 고를 수 있는 조건입니다.
 * - notice: 공고가 아닌 안내 글.
 */

export const JOB_GROUPS = [
  {
    id: "massage",
    label: "안마·헬스키퍼",
    number: "1",
    blurb: "안마사, 헬스키퍼 채용",
    description:
      "안마사, 헬스키퍼, 안마 파견처럼 손으로 몸을 돌보는 일자리입니다. 법령상 시각장애인이 할 수 있는 일이 많습니다.",
  },
  {
    id: "care",
    label: "사회복지·돌봄",
    number: "2",
    blurb: "복지관, 활동지원, 상담",
    description:
      "복지관과 사회복지 시설의 상담, 활동지원, 돌봄 일자리입니다.",
  },
  {
    id: "office",
    label: "사무·행정·문서",
    number: "3",
    blurb: "사무보조, 행정, 점자·문서",
    description:
      "사무보조, 행정, 문서 작성, 점자·교정처럼 책상에서 하는 일자리입니다.",
  },
  {
    id: "service",
    label: "서비스·현장",
    number: "4",
    blurb: "고객응대, 바리스타, 미화",
    description:
      "전화·고객응대, 바리스타, 현장 정리처럼 몸을 움직이며 사람을 만나는 일자리입니다.",
  },
  {
    id: "education",
    label: "교육·강사·예술",
    number: "5",
    blurb: "강사, 예체능, 문화",
    description: "교육과 강의, 예술·체육·문화 분야 일자리입니다.",
  },
  {
    id: "etc",
    label: "그 밖의 일자리",
    number: "6",
    blurb: "분류 밖의 여러 일자리",
    description: "위 분류에 딱 맞지 않는 그 밖의 일자리입니다. 검색어로 다시 찾아보세요.",
  },
] as const;

export const CATEGORIES = [
  {
    id: "jobs",
    label: "채용공고",
    number: "1",
    blurb: "기업과 기관이 공개한 채용 정보입니다.",
    description:
      "기업과 기관이 공개한 채용 정보입니다. 사무, 안마, 상담, 서비스 일을 한 목록에서 볼 수 있습니다.",
  },
  {
    id: "public",
    label: "공공기관·공무원",
    number: "2",
    blurb: "공무원, 공무직, 공공기관 채용입니다.",
    description: "공무원, 공무직, 공공기관이 올린 채용 정보입니다.",
  },
  {
    id: "training",
    label: "직업훈련·교육",
    number: "3",
    blurb: "훈련 과정, 훈련생, 강사 모집입니다.",
    description: "직업훈련, 교육 과정, 훈련생과 강사 모집입니다.",
  },
  {
    id: "welfare",
    label: "복지·지원제도",
    number: "4",
    blurb: "장애인일자리, 복지일자리, 안마 파견입니다.",
    description:
      "장애인일자리, 복지일자리, 안마사 파견처럼 공공에서 운영하는 참여 제도입니다.",
  },
  {
    id: "notice",
    label: "공지사항",
    number: "5",
    blurb: "일취월장을 이용할 때 필요한 안내입니다.",
    description: "일취월장을 이용하는 데 필요한 안내입니다.",
  },
] as const;

export const NOTICE_BOARD = {
  id: "notice",
  label: "공지사항",
  blurb: "일취월장을 이용할 때 필요한 안내입니다.",
  description: "일취월장을 이용하는 데 필요한 안내입니다.",
} as const;

export const BOARDS = [
  {
    id: "all",
    label: "전체",
    blurb: "모든 직군의 일자리",
    description: "모든 직군의 채용, 공공기관, 직업훈련, 복지·지원 글을 한 목록에서 봅니다.",
  },
  ...JOB_GROUPS,
  NOTICE_BOARD,
] as const;

/** 공지사항을 뺀 일자리 게시판. 첫 화면 바로가기와 탭에 씁니다. */
export const JOB_BOARDS = BOARDS.filter((board) => board.id !== "notice");

export type JobGroupId = (typeof JOB_GROUPS)[number]["id"];
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type BoardId = (typeof BOARDS)[number]["id"];
export type JobKindId = Exclude<CategoryId, "notice">;

/** 직군별로 게시판을 열기 전에 쓰던 주소. 새 구조에서는 전체 게시판의 공고 종류로 넘깁니다. */
export const LEGACY_BOARDS: Record<JobKindId, JobKindId> = {
  jobs: "jobs",
  public: "public",
  training: "training",
  welfare: "welfare",
};

const ROLE_GROUP: Record<string, JobGroupId> = {
  massage: "massage",
  counseling: "care",
  office: "office",
  braille: "office",
  phone: "service",
  barista: "service",
  cleaning: "service",
  education: "education",
  arts: "education",
  general: "etc",
};

export const DISABILITIES = [
  { id: "visual", label: "시각" },
  { id: "hearing", label: "청각" },
  { id: "physical", label: "지체" },
  { id: "developmental", label: "발달·지적" },
  { id: "mental", label: "정신" },
  { id: "brain", label: "뇌병변" },
  { id: "other", label: "기타" },
] as const;

export type DisabilityId = (typeof DISABILITIES)[number]["id"] | "all";

export const REGIONS = [
  { id: "nationwide", label: "전국" },
  { id: "remote", label: "재택" },
  { id: "seoul", label: "서울" },
  { id: "busan", label: "부산" },
  { id: "daegu", label: "대구" },
  { id: "incheon", label: "인천" },
  { id: "gwangju", label: "광주" },
  { id: "daejeon", label: "대전" },
  { id: "ulsan", label: "울산" },
  { id: "sejong", label: "세종" },
  { id: "gyeonggi", label: "경기" },
  { id: "gangwon", label: "강원" },
  { id: "chungbuk", label: "충북" },
  { id: "chungnam", label: "충남" },
  { id: "jeonbuk", label: "전북" },
  { id: "jeonnam", label: "전남" },
  { id: "gyeongbuk", label: "경북" },
  { id: "gyeongnam", label: "경남" },
  { id: "jeju", label: "제주" },
] as const;

export type RegionId = (typeof REGIONS)[number]["id"];

export const ROLES = [
  { id: "general", label: "기타·일반" },
  { id: "massage", label: "헬스키퍼·안마" },
  { id: "office", label: "사무·행정" },
  { id: "phone", label: "전화·고객응대" },
  { id: "barista", label: "바리스타" },
  { id: "arts", label: "예체능" },
  { id: "counseling", label: "상담·복지" },
  { id: "education", label: "교육·훈련" },
  { id: "cleaning", label: "현장정리·미화" },
  { id: "braille", label: "점자·음성" },
] as const;

export type RoleId = (typeof ROLES)[number]["id"];

export function isCategory(value: string): value is CategoryId {
  return CATEGORIES.some((item) => item.id === value);
}

export function isJobKind(value: string): value is JobKindId {
  return value !== "notice" && isCategory(value);
}

export function isJobGroup(value: string): value is JobGroupId {
  return JOB_GROUPS.some((item) => item.id === value);
}

export function isBoard(value: string): value is BoardId {
  return BOARDS.some((item) => item.id === value);
}

export function isDisability(value: string): value is DisabilityId {
  return value === "all" || DISABILITIES.some((item) => item.id === value);
}

export function isRegion(value: string): value is RegionId {
  return REGIONS.some((item) => item.id === value);
}

export function isRole(value: string): value is RoleId {
  return ROLES.some((item) => item.id === value);
}

/** 직무 하나를 어느 직군 게시판에 보여 줄지 정합니다. */
export function roleGroup(role: RoleId): JobGroupId {
  return ROLE_GROUP[role] ?? "etc";
}

export function categoryById(id: CategoryId) {
  return CATEGORIES.find((item) => item.id === id)!;
}

export function jobGroupById(id: JobGroupId) {
  return JOB_GROUPS.find((item) => item.id === id)!;
}

export function boardById(id: BoardId) {
  return BOARDS.find((item) => item.id === id)!;
}

export function categoryLabel(id: CategoryId) {
  return categoryById(id).label;
}

export function jobGroupLabel(id: JobGroupId) {
  return jobGroupById(id).label;
}

export function disabilityLabel(id: DisabilityId) {
  if (id === "all") return "제한 없음";
  return DISABILITIES.find((item) => item.id === id)?.label ?? id;
}

export function regionLabel(id: RegionId) {
  return REGIONS.find((item) => item.id === id)?.label ?? id;
}

export function roleLabel(id: RoleId) {
  return ROLES.find((item) => item.id === id)?.label ?? id;
}

export function disabilitySummary(ids: DisabilityId[]) {
  if (ids.length === 0 || (ids.length === 1 && ids[0] === "all")) {
    return "장애 유형 제한 없음";
  }
  return ids.map(disabilityLabel).join(", ");
}

export function regionSummary(ids: RegionId[]) {
  if (ids.length === 0) return "지역 정보 없음";
  return ids.map(regionLabel).join(", ");
}
