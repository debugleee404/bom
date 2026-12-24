import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "문의",
  description: "일취월장 운영자에게 잘못된 공고, 삭제 요청, 새 공고를 알리는 방법입니다.",
};

export default function ContactPage() {
  return (
    <PageShell
      backHref="/"
      kicker="연락"
      title="문의"
      lead="잘못된 정보, 내려 달라는 요청, 새 공고는 이메일로 보내 주세요. 일취월장은 채용을 대신 진행하지 않습니다."
    >
      <p className="prose-card">
        주소: <a href="mailto:bom260810@gmail.com">bom260810@gmail.com</a>
      </p>
      <ContactForm />
    </PageShell>
  );
}
