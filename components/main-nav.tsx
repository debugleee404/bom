"use client";

import { usePathname } from "next/navigation";
import { NavList } from "@/components/nav-list";

export function MainNav() {
  return <NavList pathname={usePathname()} />;
}
