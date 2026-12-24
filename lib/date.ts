/** 2026-11-30 → 2026.11.30. 알아보지 못한 값은 적힌 그대로 둡니다. */
export function displayDate(value: string) {
  const text = (value ?? "").trim();
  const iso = text.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (iso) {
    const month = String(Number(iso[2])).padStart(2, "0");
    const day = String(Number(iso[3])).padStart(2, "0");
    return `${iso[1]}.${month}.${day}`;
  }
  const korean = text.match(/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
  if (korean) {
    const month = String(Number(korean[2])).padStart(2, "0");
    const day = String(Number(korean[3])).padStart(2, "0");
    return `${korean[1]}.${month}.${day}`;
  }
  return text;
}

/** 음성으로 읽기 좋은 표기: 2026-11-30 → 2026년 11월 30일 */
export function spokenDate(value: string) {
  const text = (value ?? "").trim();
  const iso = text.match(/^(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (iso) return `${iso[1]}년 ${Number(iso[2])}월 ${Number(iso[3])}일`;
  const korean = text.match(/^(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
  if (korean) return `${korean[1]}년 ${Number(korean[2])}월 ${Number(korean[3])}일`;
  return text;
}
