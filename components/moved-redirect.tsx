"use client";

import { useEffect, useState } from "react";
import { NEW_SITE_URL } from "@/lib/moved-site";

const WAIT_SECONDS = 5;

export function MovedRedirect() {
  const [remaining, setRemaining] = useState(WAIT_SECONDS);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    if (stopped) return;
    if (remaining <= 0) {
      window.location.assign(NEW_SITE_URL);
      return;
    }
    const timer = window.setTimeout(() => {
      setRemaining((value) => value - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [remaining, stopped]);

  return (
    <div className={`moved-redirect${stopped ? " is-stopped" : ""}`}>
      {/* 화면 읽기 프로그램에는 바뀌는 상태만 한 번 알리고, 매초 바뀌는 숫자는 다시 읽지 않게 합니다. */}
      <p className="sr-only" role="status" aria-live="polite">
        {stopped ? "자동 이동을 멈췄습니다." : ""}
      </p>
      <p className="moved-countdown">
        <span aria-hidden="true">
          {stopped
            ? "자동 이동을 멈췄습니다. 준비가 되면 아래 단추로 새 일취월장에 가실 수 있습니다."
            : `${remaining}초 후 새 주소로 자동 이동합니다.`}
        </span>
        {stopped ? (
          <span className="sr-only">
            자동 이동을 멈췄습니다. 준비가 되면 새 일취월장 바로가기나 지금 바로 이동하기 단추를 눌러 주세요.
          </span>
        ) : (
          <span className="sr-only">
            5초 후 새 주소로 자동 이동합니다. 자동으로 가고 싶지 않으면 자동 이동 멈추기 단추를 눌러 주세요.
          </span>
        )}
      </p>
      <div className="moved-redirect-actions">
        {stopped ? (
          <button
            type="button"
            className="moved-stop"
            onClick={() => {
              setRemaining(WAIT_SECONDS);
              setStopped(false);
            }}
          >
            다시 자동 이동하기
          </button>
        ) : (
          <button type="button" className="moved-stop" onClick={() => setStopped(true)}>
            자동 이동 멈추기
          </button>
        )}
        <a className="moved-now" href={NEW_SITE_URL}>
          지금 바로 이동하기
        </a>
      </div>
    </div>
  );
}
