import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "개인정보" };

export default function PrivacyPage() {
  return (
    <PageShell backHref="/" kicker="정책" title="개인정보" lead="일취월장이 이 브라우저에 남기는 정보입니다.">
      <section className="prose-card">
        <h2>저장하는 것</h2>
        <p>글을 보기 위해 회원가입을 받지 않습니다.</p>
        <p>접근성 설정은 이 기기에만 저장됩니다. 전체 방문자 수 집계를 위해 익명의 방문 횟수만 기록하며, 개인을 식별하는 정보는 저장하지 않습니다.</p>
        <p>공고에 적힌 전화와 이메일은 원래 공개된 모집 문의처입니다.</p>
        <p>
          개인정보 문의: <a href="mailto:bom260810@gmail.com">bom260810@gmail.com</a>
        </p>
      </section>
    </PageShell>
  );
}
