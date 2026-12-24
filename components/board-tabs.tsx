import Link from "next/link";
import { Icon } from "@/components/icons";
import { boardHref, type AppliedFilter } from "@/lib/filter";
import { JOB_BOARDS, type BoardId } from "@/lib/taxonomy";

const icons: Record<BoardId, "all" | "hand" | "users" | "doc" | "phone" | "training" | "dots" | "notice"> = {
  all: "all",
  massage: "hand",
  care: "users",
  office: "doc",
  service: "phone",
  education: "training",
  etc: "dots",
  notice: "notice",
};

export function BoardTabs({ filter }: { filter: AppliedFilter }) {
  return (
    <nav className="tabs" aria-label="일자리 직군 분류">
      <ul>
        {JOB_BOARDS.map((board) => {
          const current = board.id === filter.board;
          return (
            <li key={board.id}>
              <Link href={boardHref(filter, { board: board.id, kind: "", page: 1 })} aria-current={current ? "page" : undefined}>
                <Icon name={icons[board.id]} />
                <span>{board.label}</span>
                {current ? <span className="sr-only">, 선택됨</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
