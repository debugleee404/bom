import fs from "fs";
import { isAdmin } from "@/lib/auth";
import { blogPostsFilePath } from "@/lib/blog";

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("로그인이 필요합니다.", { status: 401 });
  }
  const body = fs.readFileSync(blogPostsFilePath());
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": "attachment; filename=blog-posts.json",
    },
  });
}
