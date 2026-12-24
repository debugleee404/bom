import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell backHref="/" title="페이지를 찾지 못했습니다" lead="주소가 바뀌었거나 글이 삭제되었을 수 있습니다.">
      <p>
        <Link className="btn btn-primary" href="/">
          홈으로
        </Link>
      </p>
    </PageShell>
  );
}
