import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { MovedBanner } from "@/components/moved-banner";
import { NavMemory } from "@/components/nav-memory";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";
import "./moved-notice.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://benevolent-dango-95a17f.netlify.app"),
  title: {
    default: "일취월장 — 모든 장애인 일자리를 한곳에서",
    template: "%s · 일취월장",
  },
  description:
    "일취월장은 ‘일과 취업, 월급 받는 장애인’이라는 뜻을 담은 이름으로, 시각, 청각, 지체, 발달·지적, 정신, 뇌병변 등 모든 장애인을 위한 일자리·지원 정보 사이트입니다. 안마·헬스키퍼, 사회복지, 사무·행정처럼 직군별로 공개된 공고와 원문 링크를 안내하며, 채용을 직접 중개하지 않습니다.",
  verification: {
    google: "QmxbXYSd7ptmaZRF7G8jfvhmNK_vQ-N98_W8jsbop7A",
    other: {
      "naver-site-verification": "e6c101d1c369dfa9164bf8c0cb3d2465ebc7c839",
      "google-adsense-account": "ca-pub-5416886856100304",
    },
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "일취월장",
    url: "https://benevolent-dango-95a17f.netlify.app",
    title: "일취월장 — 모든 장애인 일자리를 한곳에서",
    description:
      "일과 취업, 월급 받는 장애인. 안마·헬스키퍼, 사회복지, 사무·행정처럼 직군별로 장애인 일자리와 지원 정보를 모았습니다.",
  },
  twitter: {
    card: "summary",
    title: "일취월장 — 모든 장애인 일자리를 한곳에서",
    description: "일과 취업, 월급 받는 장애인. 장애인 일자리와 지원 정보를 직군별로 모은 일취월장입니다.",
  },
};

const boot = `(function(){try{var root=document.documentElement;var t=localStorage.getItem("bom-text");var theme=localStorage.getItem("bom-theme");var leading=localStorage.getItem("bom-leading");if(t==="lg"||t==="xl"||t==="md")root.setAttribute("data-text",t);if(theme==="contrast"||theme==="dark")root.setAttribute("data-theme",theme);if(localStorage.getItem("bom-invert")==="on")root.setAttribute("data-invert","on");if(leading==="lg"||leading==="xl")root.setAttribute("data-leading",leading);}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-text="md" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/pretendard-variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5416886856100304"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          본문으로 건너뛰기
        </a>
        <SiteHeader />
        <Suspense fallback={null}>
          <MovedBanner />
        </Suspense>
        {children}
        <SiteFooter />
        <Suspense fallback={null}>
          <NavMemory />
        </Suspense>
      </body>
    </html>
  );
}
