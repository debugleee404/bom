"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { RateField } from "@/components/a11y-controls";
import { NavList } from "@/components/nav-list";

export function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const prevPath = useRef(pathname);

  // 다른 화면으로 넘어가면 메뉴를 접습니다.
  useEffect(() => {
    if (prevPath.current !== pathname) {
      prevPath.current = pathname;
      setOpen(false);
    }
  }, [pathname]);

  // Escape로 닫고 초점을 메뉴 단추로 돌려놓습니다. 바깥을 눌러도 닫힙니다.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      const menu = toggleRef.current?.closest(".mobile-menu");
      if (menu && !menu.contains(target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [open]);

  return (
    <div className="mobile-menu">
      <button
        ref={toggleRef}
        className="menu-toggle"
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="menu-toggle-icon" aria-hidden="true">
          {open ? "×" : "≡"}
        </span>
        <span className="menu-toggle-label">메뉴</span>
      </button>
      <div id="mobile-menu-panel" className="mobile-menu-panel" hidden={!open}>
        <NavList pathname={pathname} />
        <div className="mobile-menu-extra">
          <RateField id="bom-rate-mobile" />
        </div>
      </div>
    </div>
  );
}
