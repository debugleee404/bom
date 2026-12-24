"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

const rates = [1, 1.25, 1.5, 1.75, 2];

function savedRate(): number {
  try {
    const value = Number(window.localStorage.getItem("bom-rate"));
    return rates.includes(value) ? value : 1.25;
  } catch {
    return 1.25;
  }
}

/** 목록 카드에서 제목과 요약을 바로 읽어 주는 단추입니다. */
export function CardListen({ title, text }: { title: string; text: string }) {
  const [message, setMessage] = useState("");

  function speak() {
    window.speechSynthesis?.cancel();
    if (!window.speechSynthesis) {
      setMessage("이 브라우저에서는 음성 읽기를 사용할 수 없습니다.");
      return;
    }
    const speech = new SpeechSynthesisUtterance(text.slice(0, 600));
    speech.lang = "ko-KR";
    speech.rate = savedRate();
    window.speechSynthesis.speak(speech);
    setMessage(`${title} 음성 듣기를 시작했습니다. 속도는 ${savedRate()}배입니다.`);
  }

  return (
    <>
      <button
        className="btn btn-sm btn-soft"
        type="button"
        onClick={speak}
        aria-label={`${title} 음성 듣기`}
      >
        <Icon name="speaker" />
        음성 듣기
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {message}
      </span>
    </>
  );
}
