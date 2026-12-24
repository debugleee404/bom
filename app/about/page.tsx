import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { BLOG_CATEGORIES } from "@/lib/blog-taxonomy";
import { CATEGORIES, JOB_GROUPS } from "@/lib/taxonomy";

export const metadata: Metadata = {
  title: "소개",
  description: "일취월장이 어떤 정보를 모으는지, 이름에 담은 뜻과 누구를 위한 사이트인지 안내합니다.",
};
export default function AboutPage() {
  return (
    <PageShell
      backHref="/"
      kicker="일취월장"
      title="소개"
      lead="모든 장애인 일자리를 한곳에서 볼 수 있도록 만든 안내 사이트입니다. 일자리 중개와 지원 도움 서비스는 지금 준비하고 있습니다."
    >
      <section className="prose-card">
        <h2>이름에 담은 뜻</h2>
        <p>
          일취월장은 ‘일과 취업, 월급 받는 장애인’을 줄인 이름입니다. 장애가 있어도 일할 수
          있고, 일한 만큼 제대로 받아야 한다는 마음을 담았습니다.
        </p>
        <p>모든 장애인 일자리를 한곳에서 만날 수 있도록 돕겠습니다.</p>
      </section>
      <section className="prose-card">
        <h2>누구를 위한 사이트인가요</h2>
        <p>
          시각, 청각, 지체, 발달·지적, 정신, 뇌병변, 그 밖의 장애를 가리지 않습니다. 글마다
          해당하는 장애 유형을 적어 두었고, 유형이 한정되지 않은 글은 ‘제한 없음’으로 표시합니다.
        </p>
        <p>안마사와 헬스키퍼처럼 법령상 시각장애인만 할 수 있는 일은 시각으로만 표시합니다.</p>
      </section>
      <section className="prose-card">
        <h2>일자리는 어떻게 나누나요</h2>
        <p>일자리는 직군으로 나누고, 그 안에서 공고 종류를 다시 고를 수 있습니다.</p>
        <ul>
          {JOB_GROUPS.map((group) => (
            <li key={group.id}>
              {group.label}: {group.blurb}
            </li>
          ))}
        </ul>
        <p>
          공고 종류는{" "}
          {CATEGORIES.filter((item) => item.id !== "notice")
            .map((item) => item.label)
            .join(", ")}
          입니다.
        </p>
        <p>
          <Link href="/board/all">일자리 찾기</Link>에서 직군, 장애 유형, 지역, 직무, 공고 종류,
          검색어로 다시 고를 수 있습니다.
        </p>
      </section>
      <section className="prose-card">
        <h2>블로그 자료는 어떻게 나누나요</h2>
        <p>
          장애인 관련 정보와 혜택을 쉽게 찾도록 「세상을 봄」에 올린 글을 분류별로 옮겨 두었습니다.
        </p>
        <ul>
          {BLOG_CATEGORIES.map((item) => (
            <li key={item.id}>
              {item.label}: {item.blurb}
            </li>
          ))}
        </ul>
      </section>
      <section className="prose-card">
        <h2>일자리 중개·지원 도움 서비스는 준비 중입니다</h2>
        <p>
          신청과 서류를 함께 도와드리는 일자리 중개와 지원 도움 서비스를 준비하고 있습니다. 일취월장은
          직업소개소가 아니며, 그 전까지는 한국장애인고용공단, 복지관, 공공기관 등에 공개된 정보를
          원문 링크와 함께 보여 드립니다. 모집 조건은 수집 뒤에 바뀔 수 있습니다.
        </p>
        <p>일취월장은 봄교회의 후원으로 시작했습니다.</p>
      </section>
      <section className="prose-card">
        <h2>접근성과 문의</h2>
        <p>
          글자 크기, 줄 간격, 고대비, 어두운 화면, 색 반전, 음성 읽기는 접근성 설정에 있습니다.
          설정은 이 브라우저에 저장됩니다.
        </p>
        <p>
          문의는 <Link href="/contact">문의 페이지</Link> 또는{" "}
          <a href="mailto:bom260810@gmail.com">bom260810@gmail.com</a> 으로 보내 주세요.
        </p>
      </section>
    </PageShell>
  );
}
