import Link from "next/link";
import { OpenA11yMenuButton } from "@/components/a11y-controls";
import { Icon } from "@/components/icons";
import { BLOG_BOARDS } from "@/lib/blog-taxonomy";
import { JOB_BOARDS } from "@/lib/taxonomy";

const menus = [
  {
    href: "/board/all",
    number: "1",
    tone: "job",
    title: "일자리 찾기",
    desc: "안마·헬스키퍼, 사회복지, 사무·행정처럼 직군별로 공고를 봅니다.",
  },
  {
    href: "/blog/all",
    number: "2",
    tone: "blog",
    title: "블로그 자료",
    desc: "장애인 관련 정보와 혜택을 볼 수 있어요.",
  },
  {
    href: "/board/notice",
    number: "3",
    tone: "notice",
    title: "공지사항",
    desc: "일취월장을 이용할 때 필요한 안내입니다.",
  },
  {
    href: "/about",
    number: "4",
    tone: "about",
    title: "소개",
    desc: "이 사이트가 어떤 정보를 모으는지 확인합니다.",
  },
  {
    href: "/contact",
    number: "5",
    tone: "contact",
    title: "문의",
    desc: "잘못된 공고나 새 소식을 이메일로 알립니다.",
  },
];

export default function HomePage() {
  return (
    <main id="main" className="home-main" tabIndex={-1}>
      <div className="home-menu">
        <p className="kicker">일취월장</p>
        <h1 id="page-title" tabIndex={-1}>
          일과 취업, 월급 받는 장애인
        </h1>
        <p className="home-subtitle">
          모든 장애인 일자리를 한곳에서
        </p>
        <div className="actions">
          <Link className="btn btn-sun btn-large" href="/board/all">
            일자리 찾기
          </Link>
          <Link className="btn btn-large" href="/blog/all">
            블로그 자료실
          </Link>
        </div>

        <nav aria-label="메인 메뉴">
          <ol className="menu-list">
            {menus.map((item) => (
              <li key={item.href}>
                <Link className={`menu-btn menu-btn--${item.tone}`} href={item.href}>
                  <span className="menu-num" aria-hidden="true">
                    {item.number}
                  </span>
                  <span>
                    <span className="menu-title">{item.title}</span>
                    <span className="menu-desc">{item.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <OpenA11yMenuButton />
            </li>
          </ol>
        </nav>

        <section className="prep-banner" aria-labelledby="prep-heading">
          <span className="prep-badge">준비 중</span>
          <h2 id="prep-heading">일자리 중개·지원 도움 서비스</h2>
          <p>
            신청과 서류를 함께 도와드리는 일자리 중개와 지원 도움 서비스를 준비하고 있습니다.
            그 전까지는 공개된 채용·지원 정보를 원문과 함께 보여 드립니다.
          </p>
        </section>

        <section className="quick-section" aria-labelledby="home-job-heading">
          <h2 id="home-job-heading">
            <Icon name="jobs" />
            일자리 직군 바로가기
          </h2>
          <p className="quiet">직군을 고르면 그 일자리만 따로 열립니다.</p>
          <ul className="quick-links">
            {JOB_BOARDS.map((board) => (
              <li key={board.id}>
                <Link href={`/board/${board.id}`}>{board.label}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="quick-section" aria-labelledby="home-blog-heading">
          <h2 id="home-blog-heading">
            <Icon name="tax" />
            블로그 자료 분류
          </h2>
          <p className="quiet">
            장애인 관련 정보와 혜택을 분류별로 따로 읽습니다.
          </p>
          <ul className="quick-links">
            {BLOG_BOARDS.map((board) => (
              <li key={board.id}>
                <Link href={`/blog/${board.id}`}>{board.label}</Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
