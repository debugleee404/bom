import Link from "next/link";
import { VisitCount } from "@/components/visit-count";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <p className="footer-brand">일취월장</p>
        <p>일과 취업, 월급 받는 장애인. 시각, 청각, 지체, 발달·지적, 정신, 뇌병변 등 모든 장애인을 위한 일자리·지원 정보입니다.</p>
        <p>
          일취월장은 공개된 채용·지원 정보를 모아 원문 링크와 함께 안내합니다. 채용을 직접 중개하지 않으며,
          일자리 중개와 지원 도움 서비스는 준비하고 있습니다. 지원 전에는 원문에서 최신 내용을 다시
          확인해 주세요.
        </p>
        <p>
          문의{" "}
          <a href="mailto:bom260810@gmail.com">bom260810@gmail.com</a>
        </p>
        <VisitCount />
        <nav className="footer-nav" aria-label="바닥 메뉴">
          <ul>
            <li>
              <Link href="/board/all">일자리 찾기</Link>
            </li>
            <li>
              <Link href="/blog/all">블로그 자료</Link>
            </li>
            <li>
              <Link href="/board/notice">공지사항</Link>
            </li>
            <li>
              <Link href="/about">소개</Link>
            </li>
            <li>
              <Link href="/contact">문의</Link>
            </li>
            <li>
              <Link href="/legal/privacy">개인정보</Link>
            </li>
            <li>
              <Link href="/legal/terms">이용약관</Link>
            </li>
            <li>
              <Link href="/legal/disclaimer">법적고지</Link>
            </li>
            <li>
              <Link href="/admin">운영자 로그인</Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
