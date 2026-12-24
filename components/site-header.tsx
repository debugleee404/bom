import Link from "next/link";
import { Suspense } from "react";
import { A11yControls } from "@/components/a11y-controls";
import { Icon } from "@/components/icons";
import { MainNav } from "@/components/main-nav";
import { MobileMenu } from "@/components/mobile-menu";
import { NavList } from "@/components/nav-list";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link className="brand" href="/">
          <span className="icon-badge">
            <Icon name="sprout" />
          </span>
          <span className="brand-copy">
            <span className="brand-name">일취월장</span>
            <span className="tagline">일과 취업, 월급 받는 장애인</span>
          </span>
        </Link>
        <Suspense fallback={<NavList pathname="" />}>
          <MainNav />
        </Suspense>
        <A11yControls />
        <Suspense fallback={null}>
          <MobileMenu />
        </Suspense>
      </div>
    </header>
  );
}
