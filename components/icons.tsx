type IconName =
  | "sprout"
  | "jobs"
  | "public"
  | "training"
  | "welfare"
  | "notice"
  | "all"
  | "tax"
  | "access"
  | "search"
  | "back"
  | "check"
  | "speaker"
  | "hand"
  | "users"
  | "doc"
  | "phone"
  | "dots";

const paths: Record<IconName, string> = {
  sprout:
    "M12 21V11M12 11c0-4 3-6 6-6-1 4-3 6-6 6Zm0 0c0-4-3-6-6-6 1 4 3 6 6 6ZM5 21h14",
  jobs: "M4 8h16v11H4V8Zm4-3h8v3H8V5Zm4 6v2",
  public: "M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 18h18M12 4l8 4H4l8-4Z",
  training: "M5 5.5h10A3.5 3.5 0 0 1 18.5 9v9.5H8A3.5 3.5 0 0 0 4.5 22V6.5A1 1 0 0 1 5 5.5Z M8 9h7M8 13h7",
  welfare: "M12 20s-7-4.2-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.8-7 9-7 9Z",
  notice: "M6 9a6 6 0 1 1 12 0c0 7 2 7 2 7H4s2 0 2-7Zm4 9a2 2 0 0 0 4 0",
  all: "M5 7h14M5 12h14M5 17h14",
  tax: "M6 4h12v16l-3-2-3 2-3-2-3 2V4Zm2.5 4.5h.01M15.5 15.5h.01M8 16 16 8",
  access: "M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12S18 17.5 12 17.5 2.5 12 2.5 12Zm9.5-2.8a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z",
  search: "M11 6a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm4 9 3 3",
  back: "M15 5 8 12l7 7M8 12h10",
  check: "M5 12.5 9.2 17 19 7",
  speaker:
    "M11 5 6.5 9H3v6h3.5L11 19V5Zm4.2 3.3a5 5 0 0 1 0 7.4M17.8 5.6a9 9 0 0 1 0 12.8",
  hand: "M8 13V6a1.5 1.5 0 0 1 3 0v5m0-1.5a1.5 1.5 0 0 1 3 0V13m0-2a1.5 1.5 0 0 1 3 0v3a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-3a1.5 1.5 0 0 1 3 0",
  users:
    "M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM3 20v-1.5A4.5 4.5 0 0 1 7.5 14h2a4.5 4.5 0 0 1 4.5 4.5V20M15 14h1a4 4 0 0 1 4 4v2",
  doc: "M6 3h7l4 4v14H6V3Zm7 0v4h4M9 12h6M9 16h5",
  phone:
    "M5 4h3.5l1.8 4.2-2.2 1.4a11 11 0 0 0 4.8 4.8l1.4-2.2L18.5 14v3.5a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.2 2 2 0 0 1 5 4Z",
  dots: "M6 12h.01M12 12h.01M18 12h.01",
};

export function Icon({ name }: { name: IconName }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
      <path
        d={paths[name]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SpringArt() {
  return (
    <svg className="art" viewBox="0 0 280 220" aria-hidden="true" focusable="false">
      <rect width="280" height="220" fill="none" />
      <circle cx="214" cy="48" r="22" fill="#f6c56b" />
      <path d="M20 168c40-28 70-28 104-8 28 16 52 18 92 2" fill="none" stroke="#145c38" strokeWidth="3" />
      <path d="M78 160c8-48 18-78 22-104" fill="none" stroke="#145c38" strokeWidth="3" strokeLinecap="round" />
      <path d="M100 92c18-14 34-12 48 2-18 4-32 8-48-2Z" fill="#7dba8a" />
      <path d="M96 112c-22-8-34 2-36 16 18 2 30 0 36-16Z" fill="#4f9a68" />
      <circle cx="126" cy="62" r="7" fill="#e07a86" />
      <circle cx="142" cy="78" r="6" fill="#f3b3b8" />
      <circle cx="116" cy="80" r="5" fill="#fffdf8" stroke="#e07a86" />
      <path d="M150 168c20-36 28-58 26-86" fill="none" stroke="#145c38" strokeWidth="3" strokeLinecap="round" />
      <circle cx="176" cy="78" r="8" fill="#e07a86" />
      <circle cx="164" cy="96" r="6" fill="#f6c56b" />
      <path d="M40 176c30 10 70 12 110 4 36-8 70-6 100 8v16H40v-28Z" fill="#d7eadb" />
    </svg>
  );
}
