import { isAdmin } from "@/lib/auth";
import { loadBlogPosts } from "@/lib/blog";

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("로그인이 필요합니다.", { status: 401 });
  }
  const body = `${JSON.stringify(await loadBlogPosts(), null, 2)}\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": "attachment; filename=blog-posts.json",
      "Cache-Control": "no-store",
    },
  });
}
