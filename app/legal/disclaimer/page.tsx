import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "법적고지" };

export default function DisclaimerPage() {
  return (
    <PageShell backHref="/" kicker="정책" title="법적고지" lead="일취월장은 채용을 대신하지 않습니다.">
      <section className="prose-card">
        <h2>확인이 필요한 정보</h2>
        <p>일취월장은 직업소개소가 아닙니다. 채용 계약, 임금, 면접에 끼어들지 않습니다.</p>
        <p>모은 정보는 원문과 달라질 수 있습니다. 지원 전에 원문과 담당 기관에서 다시 확인하세요.</p>
        <p>
          정정 요청: <a href="mailto:bom260810@gmail.com">bom260810@gmail.com</a>
        </p>
      </section>
    </PageShell>
  );
}
