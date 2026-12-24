import Link from "next/link";
import { Icon } from "@/components/icons";
import { blogHref, type BlogFilter } from "@/lib/blog-filter";
import { BLOG_BOARDS, type BlogBoardId } from "@/lib/blog-taxonomy";

const icons: Record<BlogBoardId, "all" | "jobs" | "public" | "welfare" | "users" | "training" | "tax" | "access" | "sprout"> = {
  all: "all",
  jobs: "jobs",
  public: "public",
  jobprog: "welfare",
  welfare: "welfare",
  care: "users",
  training: "training",
  tax: "tax",
  access: "access",
  bom: "sprout",
};

export function BlogTabs({ filter }: { filter: BlogFilter }) {
  return (
    <nav className="tabs" aria-label="블로그 자료 분류">
      <ul>
        {BLOG_BOARDS.map((board) => {
          const current = board.id === filter.board;
          return (
            <li key={board.id}>
              <Link
                href={blogHref({ ...filter, board: board.id, page: 1 })}
                aria-current={current ? "page" : undefined}
              >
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
