"use client";

import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <PageShell backHref="/" title="페이지를 불러오지 못했습니다" lead="잠시 뒤 다시 시도해 주세요. 문제가 계속되면 홈으로 돌아가 주세요.">
      <div className="actions">
        <button className="btn btn-primary" type="button" onClick={() => reset()}>
          다시 시도
        </button>
        <Link className="btn" href="/">
          홈으로
        </Link>
      </div>
    </PageShell>
  );
}
