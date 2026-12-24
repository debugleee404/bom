"use client";

import { useEffect, useState } from "react";

type Counts = { today: number; total: number };

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://hufwjjgxkjlosvfhbqiw.supabase.co";
const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_xifi6i46BMy3I-VTSyNX_Q_goIrjpwg";
const VISITED_KEY = "bom-supabase-visited-day";

function getKstToday(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return kst.toISOString().slice(0, 10);
}

async function callVisitorRpc(fn: "record_site_visit" | "get_site_stats"): Promise<Counts | null> {
  const res = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
    },
    body: "{}",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as Partial<Counts> | null;
  if (typeof data?.today === "number" && typeof data?.total === "number") {
    return { today: data.today, total: data.total };
  }
  return null;
}

export function VisitCount() {
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const todayKey = getKstToday();
        let alreadyVisited = false;
        try {
          alreadyVisited = localStorage.getItem(VISITED_KEY) === todayKey;
        } catch {
          alreadyVisited = false;
        }

        const result = await callVisitorRpc(alreadyVisited ? "get_site_stats" : "record_site_visit");
        if (!cancelled && result) {
          setCounts(result);
          if (!alreadyVisited) {
            try {
              localStorage.setItem(VISITED_KEY, todayKey);
            } catch {
              // ignore storage errors
            }
          }
        }
      } catch {
        // ignore network errors gracefully
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!counts) {
    return (
      <p role="status">
        방문자 수를 불러오는 중입니다.
      </p>
    );
  }

  return (
    <p role="status">
      오늘 방문자 <strong>{counts.today.toLocaleString("ko-KR")}명</strong> · 누적 방문자{" "}
      <strong>{counts.total.toLocaleString("ko-KR")}명</strong>
    </p>
  );
}
