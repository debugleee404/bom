import type { BlogPostRow, PostRow } from "@/lib/db-mapping";

/**
 * Supabase(PostgREST)와 글을 주고받는 서버 전용 코드입니다.
 *
 * - 읽기: 공개(publishable/anon) 키로 RLS의 select 정책을 거쳐 읽습니다.
 * - 쓰기(등록·수정·삭제): SUPABASE_SERVICE_ROLE_KEY(서버 환경 변수 전용, NEXT_PUBLIC 아님)로만 합니다.
 *   이 파일은 서버 컴포넌트·서버 액션·라우트 핸들러에서만 불러야 합니다.
 * - 키가 없거나 표가 아직 없으면 읽기는 null을 돌려주어 호출한 쪽(JSON 파일)이 대신 보여 줍니다.
 *   쓰기는 아래 오류를 던져 서버 액션이 한국어 안내로 바꿔 보여 줍니다.
 */

const DEFAULT_SUPABASE_URL = "https://hufwjjgxkjlosvfhbqiw.supabase.co";
/** 이미 화면(components/visit-count.tsx)에 공개된 publishable(anon) 키입니다. 비밀 키가 아닙니다. */
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_xifi6i46BMy3I-VTSyNX_Q_goIrjpwg";

const REQUEST_TIMEOUT_MS = 8000;

export class SupabaseConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseConfigError";
  }
}

export class SupabaseTableMissingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupabaseTableMissingError";
  }
}

export class SupabaseWriteError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "SupabaseWriteError";
    this.status = status;
  }
}

export function supabaseUrl(): string {
  const raw =
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    DEFAULT_SUPABASE_URL;
  return raw.replace(/\/+$/, "");
}

function serviceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
}

function publicKey(): string {
  return (
    (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim() ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  );
}

/** 서버에 쓰기용 비밀 키가 있는지 (값 자체는 어디에도 보여 주지 않습니다). */
export function hasSupabaseWriteConfig(): boolean {
  return serviceRoleKey().length > 0;
}

type RestOptions = { write?: boolean };

async function restRequest(
  path: string,
  init: RequestInit = {},
  options: RestOptions = {},
): Promise<Response> {
  const key = options.write ? serviceRoleKey() : publicKey();
  if (options.write && !key) {
    throw new SupabaseConfigError("SUPABASE_SERVICE_ROLE_KEY is not configured.");
  }
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Authorization", `Bearer ${key}`);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${supabaseUrl()}/rest/v1/${path}`, {
    ...init,
    headers,
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

type Failure = { status: number; code: string; message: string };

async function readFailure(res: Response): Promise<Failure> {
  let code = "";
  let message = "";
  try {
    const body = (await res.json()) as { code?: unknown; message?: unknown };
    if (typeof body.code === "string") code = body.code;
    if (typeof body.message === "string") message = body.message;
  } catch {
    // 본문이 JSON이 아닐 때
  }
  return { status: res.status, code, message: message || res.statusText || "error" };
}

function isTableMissing(failure: Failure): boolean {
  return (
    failure.code === "PGRST205" ||
    failure.code === "42P01" ||
    (failure.status === 404 &&
      /could not find the table|relation .* does not exist/i.test(failure.message))
  );
}

function logWarning(label: string, detail: unknown) {
  if (typeof detail === "object" && detail !== null) {
    const d = detail as Partial<Failure> & { name?: string };
    console.warn(
      `[supabase] ${label} 실패: ${d.status ?? ""} ${d.code ?? ""} ${d.message ?? d.name ?? ""}`.trim(),
    );
    return;
  }
  console.warn(`[supabase] ${label} 실패: ${String(detail)}`);
}

async function selectRows<T>(table: string, label: string): Promise<T[] | null> {
  try {
    const res = await restRequest(`${table}?select=*`);
    if (!res.ok) {
      const failure = await readFailure(res);
      if (isTableMissing(failure)) {
        // 표가 아직 없으면 조용히 JSON 파일 대신 읽기로 넘어갑니다.
        return null;
      }
      logWarning(label, failure);
      return null;
    }
    const body: unknown = await res.json();
    if (!Array.isArray(body)) {
      logWarning(label, "응답이 배열이 아닙니다.");
      return null;
    }
    return body as T[];
  } catch (error) {
    logWarning(label, error instanceof Error ? { name: error.name } : error);
    return null;
  }
}

export async function selectPostRowsFromDb(): Promise<PostRow[] | null> {
  return selectRows<PostRow>("posts", "posts 읽기");
}

export async function selectBlogPostRowsFromDb(): Promise<BlogPostRow[] | null> {
  return selectRows<BlogPostRow>("blog_posts", "blog_posts 읽기");
}

function parseCountHeader(value: string | null): number | null {
  if (!value) return null;
  const total = value.split("/")[1];
  if (!total) return null;
  const count = Number.parseInt(total, 10);
  return Number.isFinite(count) ? count : null;
}

/** 쓰기용 비밀 키로 표의 줄 수를 셉니다. 실패하면 오류를 던집니다. */
export async function countRowsForWrite(table: string): Promise<number> {
  let res: Response;
  try {
    // HEAD는 오류 본문이 없어 "표가 없음"을 알아보기 어려우므로 첫 줄만 GET으로 받습니다.
    res = await restRequest(
      `${table}?select=id`,
      {
        method: "GET",
        headers: { Prefer: "count=exact", Range: "0-0" },
      },
      { write: true },
    );
  } catch (error) {
    if (error instanceof SupabaseConfigError) throw error;
    logWarning(`${table} 개수 세기`, error instanceof Error ? { name: error.name } : error);
    throw new SupabaseWriteError("데이터베이스에 연결하지 못했습니다.");
  }
  if (!res.ok) {
    const failure = await readFailure(res);
    throw toWriteError(failure);
  }
  const count = parseCountHeader(res.headers.get("content-range"));
  if (count === null) {
    throw new SupabaseWriteError("데이터베이스 응답을 읽지 못했습니다.", res.status);
  }
  return count;
}

function toWriteError(failure: Failure): Error {
  if (isTableMissing(failure)) {
    return new SupabaseTableMissingError(failure.message || "table missing");
  }
  if (failure.status === 401 || failure.status === 403) {
    return new SupabaseWriteError(
      "SUPABASE_SERVICE_ROLE_KEY 권한이 없습니다.",
      failure.status,
    );
  }
  return new SupabaseWriteError(
    failure.message || `HTTP ${failure.status}`,
    failure.status,
  );
}

async function writeRequest(
  table: string,
  label: string,
  path: string,
  init: RequestInit,
): Promise<void> {
  let res: Response;
  try {
    res = await restRequest(path, init, { write: true });
  } catch (error) {
    if (error instanceof SupabaseConfigError) throw error;
    logWarning(label, error instanceof Error ? { name: error.name } : error);
    throw new SupabaseWriteError("데이터베이스에 연결하지 못했습니다.");
  }
  if (!res.ok) {
    const failure = await readFailure(res);
    logWarning(label, failure);
    throw toWriteError(failure);
  }
}

/** 같은 id가 있으면 새 내용으로 바꾸고, 없으면 새로 넣습니다(멱등 upsert). */
export async function upsertPostRows(rows: PostRow[]): Promise<void> {
  if (rows.length === 0) return;
  await writeRequest("posts", "posts 저장", "posts?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
  });
}

export async function upsertBlogPostRows(rows: BlogPostRow[]): Promise<void> {
  if (rows.length === 0) return;
  await writeRequest("blog_posts", "blog_posts 저장", "blog_posts?on_conflict=id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify(rows),
  });
}

export async function deletePostRow(id: string): Promise<void> {
  await writeRequest(
    "posts",
    "posts 삭제",
    `posts?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: { Prefer: "return=minimal" } },
  );
}

export async function deleteBlogPostRow(id: string): Promise<void> {
  await writeRequest(
    "blog_posts",
    "blog_posts 삭제",
    `blog_posts?id=eq.${encodeURIComponent(id)}`,
    { method: "DELETE", headers: { Prefer: "return=minimal" } },
  );
}
