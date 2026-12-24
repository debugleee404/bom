import { isBlogCategory, type BlogCategoryId } from "@/lib/blog-taxonomy";

export type NaverTarget = {
  blogId: string;
  logNo: string;
};

export type BlogPreview =
  | {
      ok: true;
      title: string;
      body: string;
      summary: string;
      category: BlogCategoryId;
      publishedAt: string;
      sourceUrl: string;
    }
  | { ok: false; message: string };

const BLOG_HOSTS = new Set(["blog.naver.com", "m.blog.naver.com", "www.blog.naver.com"]);

/** 네이버 블로그 주소에서 블로그 아이디와 글 번호를 꺼냅니다. 다른 주소는 받지 않습니다. */
export function parseNaverPostUrl(input: string): NaverTarget | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (!BLOG_HOSTS.has(url.hostname.toLowerCase())) return null;

  const logNoFromQuery = url.searchParams.get("logNo") ?? "";
  const blogIdFromQuery = url.searchParams.get("blogId") ?? "";
  const pathParts = url.pathname.split("/").filter(Boolean);
  const blogId = (blogIdFromQuery || pathParts[0] || "").trim();
  const logNo = (logNoFromQuery || pathParts[1] || "").trim();

  if (!/^[A-Za-z0-9._-]{3,40}$/.test(blogId)) return null;
  if (!/^\d{6,25}$/.test(logNo)) return null;
  return { blogId, logNo };
}

export function naverPostUrl(target: NaverTarget) {
  return `https://m.blog.naver.com/${target.blogId}/${target.logNo}`;
}

function decodeEntities(value: string) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, "&");
}

/** 글 본문 HTML에서 사람이 읽을 문단만 남깁니다. */
export function htmlToLines(fragment: string) {
  const withoutScripts = fragment.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ");
  const withBreaks = withoutScripts
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h1|h2|h3|h4|h5|tr|blockquote)>/gi, "\n");
  const plain = decodeEntities(withBreaks.replace(/<[^>]+>/g, ""));
  const lines: string[] = [];
  for (const raw of plain.split("\n")) {
    const line = raw.replace(/\u200b/g, "").replace(/\s+/g, " ").trim();
    if (!line) continue;
    if (/^se-main-container/.test(line)) continue;
    if (/^(https?:\/\/|www\.)[^\s]+$/.test(line)) continue;
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(line)) continue;
    lines.push(line);
  }
  return lines;
}

export function extractNaverPost(html: string) {
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeEntities(titleMatch[1]).replace(/\s+/g, " ").replace(/\s*:\s*네이버 블로그\s*$/, "").trim()
    : "";

  const container = html.indexOf("se-main-container");
  const legacy = html.indexOf('id="postViewArea"');
  const slice = container >= 0 ? html.slice(container) : legacy >= 0 ? html.slice(legacy) : "";
  const lines = slice ? htmlToLines(slice) : [];

  return { title, lines };
}

const CATEGORY_RULES: { id: BlogCategoryId; keywords: string[] }[] = [
  { id: "bom", keywords: ["일취월장", "봄(BOM)", "봄 사이트", "봄 소식"] },
  { id: "tax", keywords: ["연말정산", "공제", "세금"] },
  { id: "access", keywords: ["톡백", "보이스오버", "돋보기", "스크린리더", "판정 기준", "보조기기"] },
  { id: "public", keywords: ["공무원", "구분모집", "공무직", "공공기관 채용"] },
  { id: "jobprog", keywords: ["장애인일자리", "참여자 모집", "복지일자리"] },
  {
    id: "care",
    keywords: ["근로지원인", "출퇴근비용", "에너지바우처", "활동지원", "보조공학기기"],
  },
  { id: "welfare", keywords: ["연금", "생계급여", "장학금", "기초생활보장", "부양의무자"] },
  { id: "training", keywords: ["직업훈련", "취업성공패키지", "헬스키퍼", "점역", "자격", "교육 과정"] },
  {
    id: "jobs",
    keywords: ["채용", "실업급여", "최저임금", "의무고용", "표준사업장", "취업", "사무직", "면접"],
  },
];

/** 제목과 본문 앞부분을 보고 알맞은 블로그 분류를 짐작합니다. 관리자가 저장 전에 바꿀 수 있습니다. */
export function guessBlogCategory(title: string, body = ""): BlogCategoryId {
  const head = `${title}\n${body.slice(0, 400)}`;
  for (const rule of CATEGORY_RULES) {
    for (const keyword of rule.keywords) {
      if (head.includes(keyword)) return rule.id;
    }
  }
  return "jobs";
}

export function dateFromHtml(html: string) {
  const meta =
    html.match(/property="article:published_time"\s+content="([^"]+)"/i)?.[1] ??
    html.match(/content="([^"]+)"\s+property="article:published_time"/i)?.[1] ??
    "";
  const found = meta.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (found) return `${found[1]}-${found[2]}-${found[3]}`;
  const korean = html.match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\./);
  if (korean) {
    return `${korean[1]}-${String(Number(korean[2])).padStart(2, "0")}-${String(Number(korean[3])).padStart(2, "0")}`;
  }
  return "";
}

export function summaryFromLines(lines: string[], title: string) {
  for (const line of lines) {
    if (line.length >= 25 && !line.startsWith("안녕하세요")) return line.slice(0, 200);
  }
  return lines[0]?.slice(0, 200) ?? title.slice(0, 200);
}

const BODY_LIMIT = 20000;

/** 네이버 블로그 글을 서버에서 읽어 제목·본문·분류를 채웁니다. 실패하면 이유를 돌려줍니다. */
export async function fetchNaverPost(input: string): Promise<BlogPreview> {
  const target = parseNaverPostUrl(input);
  if (!target) {
    return {
      ok: false,
      message:
        "네이버 블로그 글 주소를 확인해 주세요. 예: https://m.blog.naver.com/kookjjaing/224496209983",
    };
  }
  const viewUrl =
    `https://m.blog.naver.com/PostView.naver?blogId=${encodeURIComponent(target.blogId)}` +
    `&logNo=${encodeURIComponent(target.logNo)}` +
    `&proxyReferer=${encodeURIComponent(`https://m.blog.naver.com/${target.blogId}`)}`;

  let html = "";
  try {
    const response = await fetch(viewUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        Referer: `https://m.blog.naver.com/${target.blogId}`,
        "Accept-Language": "ko-KR,ko;q=0.9",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      return { ok: false, message: `블로그 글을 열지 못했습니다. (응답 ${response.status})` };
    }
    html = await response.text();
  } catch {
    return {
      ok: false,
      message: "블로그에 연결하지 못했습니다. 잠시 뒤 다시 해 보시고, 안 되면 직접 입력해 주세요.",
    };
  }

  const { title, lines } = extractNaverPost(html);
  if (!title || lines.length === 0) {
    return {
      ok: false,
      message:
        "글 내용을 읽지 못했습니다. 비공개 글이거나 네이버 화면이 바뀌었을 수 있습니다. 직접 입력해 주세요.",
    };
  }

  const body = lines.join("\n").slice(0, BODY_LIMIT);
  return {
    ok: true,
    title: title.slice(0, 200),
    body,
    summary: summaryFromLines(lines, title),
    category: guessBlogCategory(title, body),
    publishedAt: dateFromHtml(html),
    sourceUrl: naverPostUrl(target),
  };
}

export function isBlogPreviewCategory(value: string): value is BlogCategoryId {
  return isBlogCategory(value);
}
