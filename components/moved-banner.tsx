"use client";

import { usePathname } from "next/navigation";
import { newSitePathUrl } from "@/lib/moved-site";

export function MovedBanner() {
  const pathname = usePathname();
  // 첫 화면은 전체 이전 안내가 있고, 관리자 화면과 API는 그대로 두기 위해 배너를 숨깁니다.
  if (!pathname) return null;
  if (pathname === "/") return null;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  if (pathname === "/api" || pathname.startsWith("/api/")) return null;

  return (
    <aside className="moved-banner" aria-label="사이트 이전 안내">
      <div className="wrap moved-banner-inner">
        <p className="moved-banner-text">
          <strong>일취월장은 새 주소로 이전했습니다.</strong> 지금 보시는 예전 사이트에는 새 소식이 더 이상 올라오지
          않아요.
        </p>
        <a className="moved-banner-link" href={newSitePathUrl(pathname)}>
          새 일취월장에서 이어 보기 <span aria-hidden="true">→</span>
        </a>
      </div>
    </aside>
  );
}
