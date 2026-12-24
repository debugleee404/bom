export const BLOG_CATEGORIES = [
  {
    id: "jobs",
    label: "일자리·채용",
    number: "1",
    blurb: "채용 소식과 구직 준비 방법",
    description:
      "장애인 채용 소식과 구직 준비, 표준사업장, 실업급여처럼 일을 구할 때 필요한 이야기를 정리한 글입니다.",
  },
  {
    id: "public",
    label: "공무원·공공기관",
    number: "2",
    blurb: "공무원과 공공기관 채용",
    description:
      "국가·지방공무원 구분모집과 공공기관 채용 공고를 찾고 준비하는 방법을 정리한 글입니다.",
  },
  {
    id: "jobprog",
    label: "장애인일자리",
    number: "3",
    blurb: "장애인일자리 참여 모집",
    description:
      "장애인일자리 참여자 모집과 유형별 월급, 신청 방법을 정리한 글입니다.",
  },
  {
    id: "welfare",
    label: "연금·생계·장학",
    number: "4",
    blurb: "연금, 생계급여, 장학금",
    description:
      "장애인연금, 생계급여, 국가장학금처럼 매달·해마다 챙겨야 하는 돈과 관련된 제도를 정리한 글입니다.",
  },
  {
    id: "care",
    label: "활동·이동·에너지",
    number: "5",
    blurb: "근로지원인, 출퇴근비, 에너지바우처",
    description:
      "근로지원인, 출퇴근비용, 에너지바우처처럼 일하고 생활하는 데 보태 주는 지원을 정리한 글입니다.",
  },
  {
    id: "training",
    label: "훈련·자격",
    number: "6",
    blurb: "직업훈련과 자격 준비",
    description: "직업훈련 과정과 취업 지원 프로그램, 안마·점역 같은 자격 준비를 다룬 글입니다.",
  },
  {
    id: "tax",
    label: "세금·연말정산",
    number: "7",
    blurb: "연말정산과 공제",
    description: "장애인 공제와 연말정산처럼 해마다 챙겨야 하는 세금 이야기를 정리한 글입니다.",
  },
  {
    id: "access",
    label: "접근성·보조기기",
    number: "8",
    blurb: "스크린리더, 돋보기, 판정",
    description:
      "톡백·보이스오버, 화면 돋보기처럼 저시력·시각장애인이 실제로 쓰는 기능과 판정 기준을 다룬 글입니다.",
  },
  {
    id: "bom",
    label: "일취월장 소식",
    number: "9",
    blurb: "일취월장 사이트와 운영 소식",
    description: "일취월장 사이트와 운영에 관한 소식을 모은 글입니다.",
  },
] as const;

export const BLOG_BOARDS = [
  {
    id: "all",
    label: "전체",
    description: "블로그에 올린 자료를 한 목록에서 봅니다.",
  },
  ...BLOG_CATEGORIES,
] as const;

export type BlogCategoryId = (typeof BLOG_CATEGORIES)[number]["id"];
export type BlogBoardId = (typeof BLOG_BOARDS)[number]["id"];

export function isBlogCategory(value: string): value is BlogCategoryId {
  return BLOG_CATEGORIES.some((item) => item.id === value);
}

export function isBlogBoard(value: string): value is BlogBoardId {
  return BLOG_BOARDS.some((item) => item.id === value);
}

export function blogCategoryById(id: BlogCategoryId) {
  return BLOG_CATEGORIES.find((item) => item.id === id)!;
}

export function blogBoardById(id: BlogBoardId) {
  return BLOG_BOARDS.find((item) => item.id === id)!;
}

export function blogCategoryLabel(id: BlogCategoryId) {
  return blogCategoryById(id).label;
}
