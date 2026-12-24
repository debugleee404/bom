"use client";

import { useEffect, useSyncExternalStore } from "react";

type Counts = { today: number; total: number };

const empty: Counts = { today: 0, total: 0 };
let snapshot = empty;

function read(): Counts {
  const todayKey = new Date().toISOString().slice(0, 10);
  const savedDay = localStorage.getItem("bom-visit-day");
  const today = Number(localStorage.getItem("bom-visit-today") || "0");
  const total = Number(localStorage.getItem("bom-visit-total") || "0");
  const next = { today: savedDay === todayKey ? today : 0, total };
  if (snapshot.today === next.today && snapshot.total === next.total) return snapshot;
  snapshot = next;
  return snapshot;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("bom-visits", onStoreChange);
  return () => window.removeEventListener("bom-visits", onStoreChange);
}

export function VisitCount() {
  const counts = useSyncExternalStore(subscribe, read, () => empty);

  useEffect(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    const savedDay = localStorage.getItem("bom-visit-day");
    const today = savedDay === todayKey ? Number(localStorage.getItem("bom-visit-today") || "0") + 1 : 1;
    const total = Number(localStorage.getItem("bom-visit-total") || "0") + 1;
    localStorage.setItem("bom-visit-day", todayKey);
    localStorage.setItem("bom-visit-today", String(today));
    localStorage.setItem("bom-visit-total", String(total));
    snapshot = { today, total };
    window.dispatchEvent(new Event("bom-visits"));
  }, []);

  return (
    <p role="status">
      이 브라우저 기준 오늘 {counts.today}번, 누적 {counts.total}번 열었습니다. 전체 이용자 수가 아닙니다.
    </p>
  );
}
