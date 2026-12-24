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

export function PostTools({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  function readPost() {
    window.speechSynthesis?.cancel();
    const text = document.getElementById("main")?.innerText?.trim();
    if (!text || !window.speechSynthesis) {
      setMessage("이 브라우저에서는 음성 읽기를 사용할 수 없습니다.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 5000));
    utterance.lang = "ko-KR";
    utterance.rate = savedRate();
    window.speechSynthesis.speak(utterance);
    setMessage(`이 글 읽기를 시작했습니다. 속도는 ${savedRate()}배입니다.`);
  }

  async function share() {
    const url = window.location.href;
    const payload = { title, text: title, url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        setMessage("공유 창을 열었습니다.");
        return;
      }
    } catch {
      setMessage("공유를 취소했습니다.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("글 주소를 복사했습니다.");
    } catch {
      setMessage(`주소를 복사하지 못했습니다. ${url}`);
    }
  }

  return (
    <div className="actions">
      <button className="btn btn-sun" type="button" onClick={readPost}>
        <Icon name="speaker" />이 글 읽어 주기
      </button>
      <button className="btn" type="button" onClick={() => window.speechSynthesis?.cancel()}>
        읽기 멈추기
      </button>
      <button className="btn" type="button" onClick={share}>
        이 글 공유
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
