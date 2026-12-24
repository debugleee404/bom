"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { rememberNavigation } from "@/components/back-link";

export function NavMemory() {
  const pathname = usePathname();
  const search = useSearchParams();
  const previous = useRef<string | null>(null);
  const query = search.toString();
  const href = query ? `${pathname}?${query}` : pathname;

  useEffect(() => {
    rememberNavigation(href);
    const prior = previous.current;
    previous.current = href;
    if (!prior) return;
    const priorPath = prior.split("?")[0];
    const nextPath = href.split("?")[0];
    const target =
      priorPath !== nextPath
        ? document.getElementById("back-link") || document.getElementById("page-title")
        : document.getElementById("route-status") ||
          document.getElementById("result-count") ||
          document.getElementById("page-title");
    if (target instanceof HTMLElement) target.focus();
  }, [href]);

  return null;
}
