"use client";

import type { FormEvent } from "react";

export function ContactForm() {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "");
    const topic = String(data.get("topic") ?? "문의");
    const message = String(data.get("message") ?? "");
    const body = `이름: ${name}\n\n${message}`;
    window.location.href = `mailto:bom260810@gmail.com?subject=${encodeURIComponent(`[일취월장] ${topic}`)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form className="filter-panel" onSubmit={submit}>
      <h2>이메일 작성</h2>
      <div className="field">
        <label htmlFor="contact-name">이름</label>
        <input id="contact-name" name="name" autoComplete="name" />
      </div>
      <div className="field">
        <label htmlFor="contact-topic">주제</label>
        <select id="contact-topic" name="topic" defaultValue="공고 수정 요청">
          <option>공고 수정 요청</option>
          <option>공고 삭제 요청</option>
          <option>새 공고 제보</option>
          <option>기타 문의</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="contact-message">내용 (필수)</label>
        <textarea id="contact-message" name="message" required />
      </div>
      <button className="btn btn-primary" type="submit">
        이메일 앱으로 보내기
      </button>
    </form>
  );
}
