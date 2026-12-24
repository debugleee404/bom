import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "이용약관" };

export default function TermsPage() {
  return (
    <PageShell backHref="/" kicker="정책" title="이용약관" lead="사이트를 이용하는 기본 약속입니다.">
      <section className="prose-card">
        <h2>서비스</h2>
        <p>일취월장은 공개된 채용·지원 정보를 장애 유형과 관계없이 보여 주는 안내 사이트입니다.</p>
        <p>허위 공고를 올리거나 다른 사람의 정보를 함부로 올리면 글이 내려갈 수 있습니다.</p>
        <p>원문 공고의 권리는 그 글을 처음 올린 기관에 있습니다.</p>
      </section>
    </PageShell>
  );
}
