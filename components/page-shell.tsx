import Link from "next/link";
import type { ReactNode } from "react";
import { BackLink } from "@/components/back-link";

export type Crumb = {
  href?: string;
  label: string;
};

export function PageShell({
  backHref,
  kicker,
  title,
  lead,
  crumbs,
  wide = false,
  children,
}: {
  backHref: string;
  kicker?: string;
  title: string;
  lead?: string;
  crumbs?: Crumb[];
  wide?: boolean;
  children: ReactNode;
}) {
  const width = wide ? "wrap" : "wrap-narrow";
  return (
    <main id="main" tabIndex={-1}>
      <header className="page-banner">
        <div className={width}>
          <BackLink fallbackHref={backHref} />
          {crumbs && crumbs.length > 0 ? (
            <nav className="crumbs" aria-label="현재 위치">
              <ol>
                {crumbs.map((crumb, index) => {
                  const last = index === crumbs.length - 1;
                  return (
                    <li key={`${crumb.label}-${index}`}>
                      {crumb.href && !last ? (
                        <Link href={crumb.href}>{crumb.label}</Link>
                      ) : (
                        <span aria-current={last ? "page" : undefined}>{crumb.label}</span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          ) : null}
          {kicker ? <p className="kicker">{kicker}</p> : null}
          <h1 id="page-title" tabIndex={-1}>
            {title}
          </h1>
          {lead ? <p className="lead">{lead}</p> : null}
        </div>
      </header>
      <div className={`${width} page-body`}>{children}</div>
    </main>
  );
}
