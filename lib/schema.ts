import {
  isCategory,
  isDisability,
  isRegion,
  isRole,
  type CategoryId,
  type DisabilityId,
  type RegionId,
  type RoleId,
} from "@/lib/taxonomy";
import type { Post } from "@/lib/types";

const LIMITS = {
  title: 200,
  company: 200,
  location: 300,
  salary: 200,
  deadline: 80,
  phone: 40,
  email: 120,
  url: 500,
  author: 80,
  body: 20000,
};

export function seoulToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function text(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").replace(/\u0000/g, "").trim().slice(0, max);
}

function validUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function parsePostForm(
  formData: FormData,
  existing?: Post,
): { post: Post } | { errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const title = text(formData.get("title"), LIMITS.title);
  const categoryValue = text(formData.get("category"), 40);
  const company = text(formData.get("company"), LIMITS.company);
  const location = text(formData.get("location"), LIMITS.location);
  const salary = text(formData.get("salary"), LIMITS.salary);
  const deadline = text(formData.get("deadline"), LIMITS.deadline);
  const phone = text(formData.get("phone"), LIMITS.phone);
  const email = text(formData.get("email"), LIMITS.email);
  const url = text(formData.get("url"), LIMITS.url);
  const author = text(formData.get("author"), LIMITS.author);
  const body = text(formData.get("body"), LIMITS.body + 1);
  const roleValue = text(formData.get("role"), 40) || "general";
  const closed = text(formData.get("closed"), 10) === "1";

  if (title.length < 2) errors.title = "제목을 두 글자 이상 적어 주세요.";
  if (!isCategory(categoryValue)) errors.category = "게시판을 선택해 주세요.";
  if (!isRole(roleValue)) errors.role = "직무를 선택해 주세요.";
  if (body.length < 1) errors.body = "본문을 적어 주세요.";
  if (body.length > LIMITS.body) errors.body = "본문이 너무 깁니다. 2만 자 안으로 줄여 주세요.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "이메일 형식을 확인해 주세요.";
  }
  if (phone && !/^[0-9+\-().\s]+$/.test(phone)) {
    errors.phone = "전화번호는 숫자와 하이픈으로 적어 주세요.";
  }
  if (!validUrl(url)) errors.url = "원문 주소는 http 또는 https로 시작하는 주소여야 합니다.";

  const disabilityValues = formData
    .getAll("disabilities")
    .map((value) => String(value))
    .filter(isDisability);
  const specific = disabilityValues.filter((value): value is Exclude<DisabilityId, "all"> => value !== "all");
  const disabilities: DisabilityId[] = specific.length > 0 ? specific : disabilityValues.includes("all") ? ["all"] : [];
  if (disabilities.length === 0) {
    errors.disabilities = "장애 유형을 하나 이상 선택해 주세요. 제한이 없으면 ‘제한 없음’을 고르세요.";
  }

  const regionValues = formData.getAll("regions").map((value) => String(value)).filter(isRegion);
  const specificRegions = regionValues.filter((value) => value !== "nationwide");
  const regions: RegionId[] =
    specificRegions.length > 0 ? specificRegions : regionValues.includes("nationwide") ? ["nationwide"] : [];
  if (regions.length === 0) errors.regions = "지역을 하나 이상 선택해 주세요. 전국이면 ‘전국’을 고르세요.";

  if (Object.keys(errors).length > 0) return { errors };

  return {
    post: {
      id: existing?.id ?? `n${Date.now().toString(36)}`,
      category: categoryValue as CategoryId,
      title,
      company,
      location,
      regions,
      disabilities,
      role: roleValue as RoleId,
      salary,
      deadline,
      closed,
      phone,
      email,
      url,
      author,
      postedAt: existing?.postedAt ?? seoulToday(),
      imported: existing?.imported ?? false,
      body: body.slice(0, LIMITS.body),
    },
  };
}

export function isPost(value: unknown): value is Post {
  if (!value || typeof value !== "object") return false;
  const post = value as Partial<Post>;
  return (
    typeof post.id === "string" &&
    post.id.length > 0 &&
    typeof post.category === "string" &&
    isCategory(post.category) &&
    typeof post.title === "string" &&
    typeof post.body === "string" &&
    Array.isArray(post.regions) &&
    post.regions.every((region) => typeof region === "string" && isRegion(region)) &&
    Array.isArray(post.disabilities) &&
    post.disabilities.length > 0 &&
    post.disabilities.every((item) => typeof item === "string" && isDisability(item)) &&
    typeof post.role === "string" &&
    isRole(post.role) &&
    typeof post.closed === "boolean"
  );
}
