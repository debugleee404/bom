import { isAdmin } from "@/lib/auth";
import { loadPosts } from "@/lib/posts";

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("로그인이 필요합니다.", { status: 401 });
  }
  const body = `${JSON.stringify(await loadPosts(), null, 2)}\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": "attachment; filename=posts.json",
      "Cache-Control": "no-store",
    },
  });
}
