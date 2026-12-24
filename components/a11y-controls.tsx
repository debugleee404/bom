"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

type TextSize = "md" | "lg" | "xl";
type ThemeName = "default" | "dark" | "contrast";
type Leading = "md" | "lg" | "xl";
type Rate = 1 | 1.25 | 1.5 | 1.75 | 2;

type Prefs = {
  text: TextSize;
  theme: ThemeName;
  invert: boolean;
  leading: Leading;
  rate: Rate;
};

const sizes: TextSize[] = ["md", "lg", "xl"];
const rates: Rate[] = [1, 1.25, 1.5, 1.75, 2];
const rateLabel: Record<Rate, string> = {
  1: "1배(보통)",
  1.25: "1.25배(조금 빠르게)",
  1.5: "1.5배(빠르게)",
  1.75: "1.75배(더 빠르게)",
  2: "2배(아주 빠르게)",
};
const sizeLabel: Record<TextSize, string> = { md: "보통", lg: "크게", xl: "아주 크게" };
const leadingLabel: Record<Leading, string> = { md: "보통", lg: "넓게", xl: "아주 넓게" };
const themeLabel: Record<ThemeName, string> = {
  default: "기본",
  dark: "어두운 화면",
  contrast: "고대비",
};

const serverPrefs: Prefs = { text: "md", theme: "default", invert: false, leading: "md", rate: 1.25 };
let current = serverPrefs;
let announce = "";

function readPrefs(): Prefs {
  const savedText = localStorage.getItem("bom-text");
  const savedTheme = localStorage.getItem("bom-theme");
  const savedLeading = localStorage.getItem("bom-leading");
  const text: TextSize = savedText === "lg" || savedText === "xl" ? savedText : "md";
  const theme: ThemeName =
    savedTheme === "contrast" || savedTheme === "dark" || savedTheme === "default" ? savedTheme : "default";
  const leading: Leading = savedLeading === "lg" || savedLeading === "xl" ? savedLeading : "md";
  const invert = localStorage.getItem("bom-invert") === "on";
  const savedRate = Number(localStorage.getItem("bom-rate"));
  const rate: Rate = (rates as number[]).includes(savedRate) ? (savedRate as Rate) : 1.25;
  const next = { text, theme, invert, leading, rate };
  if (
    current.text === next.text &&
    current.theme === next.theme &&
    current.invert === next.invert &&
    current.leading === next.leading &&
    current.rate === next.rate
  ) {
    return current;
  }
  current = next;
  return current;
}

function apply(next: Prefs, message: string) {
  const root = document.documentElement;
  root.setAttribute("data-text", next.text);
  if (next.theme === "default") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", next.theme);
  if (next.invert) root.setAttribute("data-invert", "on");
  else root.removeAttribute("data-invert");
  if (next.leading === "md") root.removeAttribute("data-leading");
  else root.setAttribute("data-leading", next.leading);
  localStorage.setItem("bom-text", next.text);
  localStorage.setItem("bom-theme", next.theme);
  localStorage.setItem("bom-invert", next.invert ? "on" : "off");
  localStorage.setItem("bom-leading", next.leading);
  localStorage.setItem("bom-rate", String(next.rate));
  current = next;
  announce = message;
  window.dispatchEvent(new Event("bom-a11y"));
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("bom-a11y", onStoreChange);
  return () => window.removeEventListener("bom-a11y", onStoreChange);
}

function step<T extends string>(order: T[], value: T, direction: -1 | 1) {
  const index = Math.max(0, order.indexOf(value));
  return order[Math.min(order.length - 1, Math.max(0, index + direction))];
}

export function OpenA11yMenuButton() {
  return (
    <button
      className="menu-btn"
      type="button"
      onClick={() => window.dispatchEvent(new Event("bom-open-a11y"))}
    >
      <span className="menu-num" aria-hidden="true">
        6
      </span>
      <span>
        <span className="menu-title">접근성 설정</span>
        <span className="menu-desc">글자 크기, 줄 간격, 고대비, 색 반전, 음성 읽기와 속도</span>
      </span>
    </button>
  );
}

export function RateField({ id = "bom-rate" }: { id?: string }) {
  const prefs = useSyncExternalStore(subscribe, readPrefs, () => serverPrefs);

  function setRate(rate: Rate) {
    if (rate === prefs.rate) {
      apply(prefs, `읽기 속도는 이미 ${rateLabel[rate]}입니다.`);
      return;
    }
    apply({ ...prefs, rate }, `읽기 속도를 ${rateLabel[rate]}로 바꿨습니다.`);
  }

  return (
    <span className="rate-field">
      <label htmlFor={id}>음성 속도</label>
      <select id={id} value={prefs.rate} onChange={(event) => setRate(Number(event.target.value) as Rate)}>
        {rates.map((rate) => (
          <option key={rate} value={rate}>
            {rate}배
          </option>
        ))}
      </select>
    </span>
  );
}

export function A11yControls() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const prefs = useSyncExternalStore(subscribe, readPrefs, () => serverPrefs);
  useEffect(() => {
    const onOpen = () => dialogRef.current?.showModal();
    window.addEventListener("bom-open-a11y", onOpen);
    return () => window.removeEventListener("bom-open-a11y", onOpen);
  }, []);
  const message = useSyncExternalStore(
    subscribe,
    () => announce,
    () => "",
  );

  function open() {
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
    openerRef.current?.focus();
  }

  function setText(text: TextSize) {
    if (text === prefs.text) {
      apply(prefs, `글자 크기는 이미 ${sizeLabel[text]}입니다.`);
      return;
    }
    apply({ ...prefs, text }, `글자 크기를 ${sizeLabel[text]}로 바꿨습니다.`);
  }

  function setLeading(leading: Leading) {
    apply({ ...prefs, leading }, `줄 간격을 ${leadingLabel[leading]}로 바꿨습니다.`);
  }

  function setTheme(theme: ThemeName) {
    apply({ ...prefs, theme }, `화면을 ${themeLabel[theme]}으로 바꿨습니다.`);
  }

  function setRate(rate: Rate) {
    if (rate === prefs.rate) {
      apply(prefs, `읽기 속도는 이미 ${rateLabel[rate]}입니다.`);
      return;
    }
    apply({ ...prefs, rate }, `읽기 속도를 ${rateLabel[rate]}로 바꿨습니다.`);
  }

  function readPage() {
    window.speechSynthesis?.cancel();
    const text = document.getElementById("main")?.innerText?.trim();
    if (!text || !window.speechSynthesis) {
      apply(prefs, "이 브라우저에서는 음성 읽기를 사용할 수 없습니다.");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 4000));
    utterance.lang = "ko-KR";
    utterance.rate = prefs.rate;
    window.speechSynthesis.speak(utterance);
    apply(prefs, `페이지 읽기를 시작했습니다. 읽기 속도는 ${rateLabel[prefs.rate]}입니다. 멈추려면 읽기 멈추기를 누르세요.`);
  }

  function stopReading() {
    window.speechSynthesis?.cancel();
    apply(prefs, "읽기를 멈췄습니다.");
  }

  return (
    <div className="a11y">
      <span className="a11y-rate-desktop">
        <RateField />
      </span>
      <button ref={openerRef} className="btn btn-sun" type="button" onClick={open}>
        접근성<span className="a11y-btn-extra"> 설정</span>
      </button>
      <p className="sr-only" role="status" aria-live="polite">
        {message}
      </p>
      <dialog ref={dialogRef} aria-labelledby="a11y-title">
        <h2 id="a11y-title">접근성 설정</h2>
        <p>선택한 값은 이 브라우저에 저장되어 다음에 열어도 유지됩니다.</p>
        <button className="btn" type="button" onClick={close}>
          닫기
        </button>

        <div className="setting-block">
          <h3>글자 크기</h3>
          <p>지금: {sizeLabel[prefs.text]}</p>
          <div className="actions" role="group" aria-label="글자 크기">
            <button className="btn" type="button" onClick={() => setText(step(sizes, prefs.text, -1))}>
              한 단계 작게
            </button>
            <button className="btn" type="button" onClick={() => setText(step(sizes, prefs.text, 1))}>
              한 단계 크게
            </button>
            {sizes.map((size) => (
              <button
                key={size}
                className="btn"
                type="button"
                aria-pressed={prefs.text === size}
                onClick={() => setText(size)}
              >
                {sizeLabel[size]}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-block">
          <h3>줄 간격</h3>
          <p>지금: {leadingLabel[prefs.leading]}</p>
          <div className="actions" role="group" aria-label="줄 간격">
            {(["md", "lg", "xl"] as Leading[]).map((leading) => (
              <button
                key={leading}
                className="btn"
                type="button"
                aria-pressed={prefs.leading === leading}
                onClick={() => setLeading(leading)}
              >
                {leadingLabel[leading]}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-block">
          <h3>화면 색</h3>
          <p>고대비는 검은 바탕과 노란 글씨입니다. 어두운 화면은 눈부심을 줄인 색입니다.</p>
          <div className="actions" role="group" aria-label="화면 색">
            {(["default", "dark", "contrast"] as ThemeName[]).map((theme) => (
              <button
                key={theme}
                className="btn"
                type="button"
                aria-pressed={prefs.theme === theme}
                onClick={() => setTheme(theme)}
              >
                {themeLabel[theme]}
                {prefs.theme === theme ? " 켜짐" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-block">
          <h3>색 반전</h3>
          <p>화면의 밝기와 색을 뒤집습니다. 고대비와 따로 켤 수 있습니다.</p>
          <button
            className="btn"
            type="button"
            aria-pressed={prefs.invert}
            onClick={() => apply({ ...prefs, invert: !prefs.invert }, prefs.invert ? "색 반전을 껐습니다." : "색 반전을 켰습니다.")}
          >
            {prefs.invert ? "색 반전 끄기" : "색 반전 켜기"}
          </button>
        </div>

        <div className="setting-block">
          <h3>읽기 속도</h3>
          <p>음성으로 읽을 때의 속도입니다. 지금: {rateLabel[prefs.rate]}</p>
          <div className="actions" role="group" aria-label="읽기 속도">
            {rates.map((rate) => (
              <button
                key={rate}
                className="btn"
                type="button"
                aria-pressed={prefs.rate === rate}
                onClick={() => setRate(rate)}
              >
                {rateLabel[rate]}
                {prefs.rate === rate ? " 켜짐" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-block">
          <h3>음성으로 읽기</h3>
          <p>이 페이지의 글을 한국어 음성으로 읽습니다. 화면 읽기 프로그램을 쓰는 경우에는 그 프로그램의 읽기를 써도 됩니다.</p>
          <div className="actions">
            <button className="btn" type="button" onClick={readPage}>
              이 페이지 읽어 주기
            </button>
            <button className="btn" type="button" onClick={stopReading}>
              읽기 멈추기
            </button>
          </div>
        </div>

        <div className="setting-block">
          <h3>키보드</h3>
          <ul>
            <li>Tab: 다음 항목, Shift+Tab: 이전 항목</li>
            <li>Enter: 링크나 단추 선택</li>
            <li>Escape: 이 창 닫기</li>
            <li>페이지 맨 위의 본문으로 건너뛰기 링크로 메뉴를 지나칩니다.</li>
            <li>하위 페이지 맨 앞의 뒤로가기는 이전 화면으로 돌아갑니다.</li>
          </ul>
        </div>

        <button className="btn btn-primary" type="button" onClick={close}>
          확인 및 닫기
        </button>
      </dialog>
    </div>
  );
}
