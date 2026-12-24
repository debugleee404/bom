"use client";

import { Icon } from "@/components/icons";

const STACK_KEY = "bom-nav-stack";

function readStack() {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(STACK_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function BackLink({ fallbackHref }: { fallbackHref: string }) {
  return (
    <a
      id="back-link"
      className="back-link"
      href={fallbackHref}
      onClick={(event) => {
        event.preventDefault();
        const stack = readStack();
        let next = fallbackHref;
        if (stack.length > 1) {
          stack.pop();
          next = stack[stack.length - 1] || fallbackHref;
          sessionStorage.setItem(STACK_KEY, JSON.stringify(stack));
        } else {
          sessionStorage.setItem(STACK_KEY, JSON.stringify([]));
        }
        window.location.assign(next);
      }}
    >
      <Icon name="back" />
      뒤로가기
    </a>
  );
}

export function rememberNavigation(href: string) {
  const stack = readStack();
  if (stack[stack.length - 1] !== href) {
    stack.push(href);
    sessionStorage.setItem(STACK_KEY, JSON.stringify(stack.slice(-40)));
  }
}
