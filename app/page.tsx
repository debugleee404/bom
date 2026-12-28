import type { Metadata } from "next";
import { MovedRedirect } from "@/components/moved-redirect";
import { NEW_SITE_URL } from "@/lib/moved-site";

export const metadata: Metadata = {
  title: "사이트 주소가 이전되었습니다",
  description:
    "일취월장 사이트 주소가 이전했습니다. 더 빠르고 편해진 새 일취월장(https://bom-new-site.vercel.app)에서 모든 장애인 일자리와 복지 정보를 만나보실 수 있습니다.",
};

export default function HomePage() {
  return (
    <main id="main" className="home-main moved-main" tabIndex={-1}>
      <div className="moved-card">
        <p className="moved-kicker">사이트 이전 안내</p>
        <h1 id="page-title" tabIndex={-1}>
          일취월장 사이트 주소가 이전되었습니다
        </h1>

        <figure className="moved-figure">
          <img
            src="/moved-notice.png"
            alt="일취월장 사이트가 새로운 주소로 이전했습니다"
            width={1344}
            height={756}
            decoding="async"
          />
        </figure>

        <p className="moved-lead">
          더 빠르고 편해진 새 일취월장(<strong>{NEW_SITE_URL}</strong>)에서 모든 장애인 일자리와 복지 정보를
          만나보실 수 있습니다.
        </p>

        <div className="moved-actions">
          <a className="moved-go" href={NEW_SITE_URL}>
            새 일취월장 바로가기 <span aria-hidden="true">→</span>
          </a>
        </div>

        <MovedRedirect />

        <p className="moved-footnote">
          예전 일취월장 주소는 이 안내 화면만 남아 있습니다. 새 일취월장에서 일자리 공고와 블로그 자료를 그대로
          보실 수 있습니다.
        </p>
      </div>
    </main>
  );
}
