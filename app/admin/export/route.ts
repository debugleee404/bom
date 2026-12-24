import { isAdmin } from "@/lib/auth";
import { postsFilePath } from "@/lib/posts";
import fs from "fs";

export async function GET() {
  if (!(await isAdmin())) {
    return new Response("로그인이 필요합니다.", { status: 401 });
  }
  const body = fs.readFileSync(postsFilePath());
  return new Response(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": "attachment; filename=posts.json",
    },
  });
}
