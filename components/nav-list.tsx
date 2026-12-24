import Link from "next/link";

type NavLink = {
  href: string;
  label: string;
};

const topLinks: NavLink[] = [
  { href: "/", label: "홈" },
  { href: "/board/all", label: "일자리 찾기" },
  { href: "/blog/all", label: "블로그 자료실" },
  { href: "/board/notice", label: "공지사항" },
  { href: "/about", label: "소개" },
  { href: "/contact", label: "문의" },
];

function isCurrent(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/board/all") {
    return pathname.startsWith("/board/") && pathname !== "/board/notice";
  }
  if (href === "/blog/all") {
    return pathname.startsWith("/blog/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavList({ pathname }: { pathname: string }) {
  return (
    <nav className="primary-nav" aria-label="주요 메뉴">
      <ul className="nav-top">
        {topLinks.map((link) => {
          const current = isCurrent(link.href, pathname);
          return (
            <li key={link.href}>
              <Link href={link.href} aria-current={current ? "page" : undefined}>
                {link.label}
                {current ? <span className="sr-only">, 현재 페이지</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
