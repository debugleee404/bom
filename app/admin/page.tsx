import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { AdminPanel, LoginPanel } from "@/components/admin-panel";
import { BlogAdminPanel } from "@/components/blog-admin-panel";
import { isAdmin } from "@/lib/auth";
import { loadBlogPosts } from "@/lib/blog";
import { loadPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false },
};

const statusMessage: Record<string, string> = {
  in: "로그인했습니다.",
  saved: "글을 저장했습니다.",
  deleted: "글을 삭제했습니다.",
  missing: "글을 찾지 못했습니다.",
  "write-failed": "데이터베이스에 저장하지 못해 삭제하지 못했습니다. 설정이 아직 끝나지 않았거나 잠시 문제가 생겼습니다. 일취월장 운영진에게 알려 주세요.",
  "blog-saved": "블로그 자료를 저장했습니다.",
  "blog-deleted": "블로그 자료를 삭제했습니다.",
  "blog-missing": "블로그 자료를 찾지 못했습니다.",
  "blog-write-failed":
    "데이터베이스에 저장하지 못해 삭제하지 못했습니다. 설정이 아직 끝나지 않았거나 잠시 문제가 생겼습니다. 일취월장 운영진에게 알려 주세요.",
};

type AdminProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function AdminPage(props: AdminProps) {
  return (
    <Suspense
      fallback={
        <main id="main" tabIndex={-1}>
          <div className="wrap-narrow">
            <p role="status">관리자 화면을 확인하는 중입니다.</p>
          </div>
        </main>
      }
    >
      <AdminView {...props} />
    </Suspense>
  );
}

function AdminTabs({ tab }: { tab: "posts" | "blog" }) {
  return (
    <nav className="tabs admin-tabs" aria-label="관리자 메뉴">
      <ul>
        <li>
          <Link href="/admin" aria-current={tab === "posts" ? "page" : undefined}>
            일자리 공고 관리
            {tab === "posts" ? <span className="sr-only">, 선택됨</span> : null}
          </Link>
        </li>
        <li>
          <Link href="/admin?tab=blog" aria-current={tab === "blog" ? "page" : undefined}>
            블로그 자료 올리기
            {tab === "blog" ? <span className="sr-only">, 선택됨</span> : null}
          </Link>
        </li>
      </ul>
    </nav>
  );
}

async function AdminView({ searchParams }: AdminProps) {
  const params = await searchParams;
  const status = typeof params.status === "string" ? params.status : "";
  const message = statusMessage[status] ?? "";
  const tab = params.tab === "blog" ? "blog" : "posts";
  const authed = await isAdmin();
  const posts = authed && tab === "posts" ? await loadPosts() : [];
  const blogPosts = authed && tab === "blog" ? await loadBlogPosts() : [];

  return (
    <PageShell backHref="/" kicker="운영" title="관리자" lead="글을 올리거나 고치거나 지웁니다. 비밀번호는 서버에만 있습니다.">
      {message ? (
        <p id="route-status" className="status" role="status" tabIndex={-1}>
          {message}
        </p>
      ) : null}
      {authed ? <AdminTabs tab={tab} /> : null}
      {authed ? (
        tab === "blog" ? (
          <BlogAdminPanel posts={blogPosts} />
        ) : (
          <AdminPanel posts={posts} />
        )
      ) : (
        <LoginPanel />
      )}
    </PageShell>
  );
}
