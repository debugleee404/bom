import assert from "node:assert/strict";
import test from "node:test";
import { displayDate, spokenDate } from "../lib/date";

test("등록일은 2026.11.30 모양으로 보여 준다", () => {
  assert.equal(displayDate("2026-11-30"), "2026.11.30");
  assert.equal(displayDate("2026-1-5"), "2026.01.05");
  assert.equal(displayDate("2026년 11월 30일"), "2026.11.30");
  assert.equal(displayDate(" 2026.12.02 "), "2026.12.02");
});

test("등록일은 음성으로 읽기 좋게 2026년 11월 30일로 바꾼다", () => {
  assert.equal(spokenDate("2026-11-30"), "2026년 11월 30일");
  assert.equal(spokenDate("2026-1-5"), "2026년 1월 5일");
  assert.equal(spokenDate("2026년 12월 2일"), "2026년 12월 2일");
});

test("날짜가 아닌 값은 적힌 그대로 둔다", () => {
  assert.equal(displayDate(""), "");
  assert.equal(displayDate("상시"), "상시");
  assert.equal(spokenDate("채용 시"), "채용 시");
});
