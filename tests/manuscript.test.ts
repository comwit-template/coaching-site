import { describe, expect, it } from "vitest";
import { usedWon } from "@/lib/course";
import { allowanceOf, isOpen, openDays, seoulDate, slotLabel } from "@/lib/manuscript/desk";
import { drawMark, glyphAt } from "@/lib/manuscript/pen";
import { checkMarks, draftMarks, readProof, rowsOf, shiftMarks, toCells, type MarkDraft } from "@/lib/manuscript/proof";
import { cellAt, fitSheet, offsetOf } from "@/lib/manuscript/writing";

const read = (body: string, drafts: MarkDraft[]) => readProof(body, draftMarks(body, drafts));
const why = { reason: "이유" };

describe("reading a corrected manuscript", () => {
  it("cuts, swaps, adds and moves words into one clean sentence", () => {
    const body = "저는 어제 정말로 보고서를 작성을 완료했습니다.";
    const proof = read(body, [
      { kind: "cut", find: "정말로 ", ...why },
      { kind: "swap", find: "작성을 완료했습니다", text: "마쳤습니다", ...why },
      { kind: "add", find: "보고서를", text: "분기 ", ...why },
      { kind: "move", find: "어제 ", before: "저는", ...why },
      { kind: "note", find: "보고서를", ...why },
    ]);
    expect(proof.clean).toBe("어제 저는 분기 보고서를 마쳤습니다.");
    expect(proof.original).toBe(body);
  });
  it("sends every remaining letter to its own cell and never leaves double blanks", () => {
    const proof = read("하나 둘 셋 넷", [{ kind: "cut", find: "둘", ...why }, { kind: "cut", find: "넷", ...why }]);
    expect(proof.clean).toBe("하나 셋");
    const places = proof.glyphs.flatMap((glyph) => glyph.to ?? []);
    expect(places.toSorted((a, b) => a - b)).toEqual(places.map((_, i) => i));
  });
  it("keeps the indent of the first line", () => {
    expect(readProof(" 가나다", []).glyphs[1].to).toBe(1);
  });
  it("starts letters of one phrase together so the phrase does not stretch", () => {
    const proof = read("앞말 남는 말 뒷말", [{ kind: "cut", find: "앞말 ", ...why }]);
    const waves = new Set(proof.glyphs.filter((glyph) => glyph.to !== null).map((glyph) => glyph.wave));
    expect(waves.size).toBe(1);
  });
  it("refuses marks that overlap, run off the page or say nothing", () => {
    const cut = { kind: "cut", ...why } as const;
    expect(() => checkMarks(10, [{ id: "a", ...cut, from: 0, to: 4 }, { id: "b", ...cut, from: 3, to: 6 }])).toThrow("겹쳤어요");
    expect(() => checkMarks(10, [{ id: "a", ...cut, from: 8, to: 12 }])).toThrow("밖에");
    expect(() => checkMarks(10, [{ id: "a", ...cut, from: 2, to: 2 }])).toThrow("글자가 없어요");
    expect(() => checkMarks(10, [{ id: "a", kind: "swap", ...why, from: 2, to: 4 }])).toThrow("새로 쓸 글");
    expect(() => checkMarks(10, [{ id: "a", kind: "move", ...why, from: 2, to: 6, at: 4 }])).toThrow("옮길 자리");
    expect(checkMarks(10, [{ id: "a", ...cut, from: 0, to: 4 }, { id: "n", kind: "note", ...why, from: 2, to: 6 }])).toHaveLength(2);
  });
  it("moves marks along when the text around them is edited", () => {
    const body = "하나 둘 셋";
    const marks = draftMarks(body, [{ kind: "cut", find: "하나 ", ...why }, { kind: "cut", find: "셋", ...why }]);
    const shifted = shiftMarks(marks, body, "하나 둘둘둘 셋");
    expect(shifted.map(({ from, to }) => [from, to])).toEqual([[0, 3], [7, 8]]);
    expect(shiftMarks(marks, body, "하나 둘 넷").map((mark) => mark.from)).toEqual([0]);
  });
});

describe("cells", () => {
  it("counts what the eye sees as one cell", () => {
    expect(toCells("한글".normalize("NFD"))).toEqual(["한", "글"]);
    expect(toCells("가\r\n\n나\t다")).toEqual(["가", " ", "나", " ", "다"]);
    expect(toCells("👩‍💻!")).toHaveLength(2);
  });
  it("keeps the text behind the cursor when something too long goes in the middle", () => {
    const full = "가".repeat(100) + "나".repeat(100);
    const raw = full.slice(0, 100) + "새글" + full.slice(100);
    expect(fitSheet(raw, 102)).toEqual({ text: full, caret: 100, dropped: 2 });
    expect(fitSheet("가".repeat(230), 230)).toEqual({ text: "가".repeat(200), caret: 200, dropped: 30 });
    expect(fitSheet("가\n나", 3)).toEqual({ text: "가 나", caret: 3, dropped: 0 });
  });
  it("turns cursor offsets into cells and back", () => {
    const text = "가👩‍💻나";
    expect(cellAt(text, text.length - 1)).toBe(2);
    expect(offsetOf(toCells(text), 2)).toBe(text.length - 1);
  });
});

describe("drawing", () => {
  it("breaks a mark at the end of each row, for twenty and for ten cells", () => {
    expect(rowsOf(8, 23, 10)).toEqual([
      { row: 0, start: 8, end: 10 },
      { row: 1, start: 0, end: 10 },
      { row: 2, start: 0, end: 3 },
    ]);
    const cells = Array.from({ length: 40 }, () => "가");
    const mark = { id: "a", kind: "cut", from: 8, to: 23, reason: "이유" } as const;
    expect(drawMark(mark, 0, 10, cells).paths).toHaveLength(3);
    expect(drawMark(mark, 0, 20, cells).paths).toHaveLength(2);
    // 언제 그려도 같은 선이라 서버와 브라우저의 그림이 어긋나지 않는다.
    expect(drawMark(mark, 0, 20, cells)).toEqual(drawMark(mark, 0, 20, cells));
  });
  it("starts each letter in its first cell and leaves it in its last", () => {
    const { glyphs } = read("하나 둘 셋 넷 다섯", [{ kind: "cut", find: "둘 ", ...why }, { kind: "move", find: "셋 ", before: "하나", ...why }]);
    for (const glyph of glyphs) {
      if (glyph.from !== null) expect(glyphAt(glyph, 0, 5, 10)).toMatchObject({ x: glyph.from % 5, y: Math.floor(glyph.from / 5), opacity: 1 });
      if (glyph.to === null) expect(glyphAt(glyph, 1, 5, 10).opacity).toBe(0);
      else {
        const end = glyphAt(glyph, 1, 5, 10);
        expect([end.x, end.opacity]).toEqual([glyph.to % 5, 1]);
        expect(end.y).toBeCloseTo(Math.floor(glyph.to / 5));
      }
    }
  });
});

describe("the coach's desk", () => {
  // 2026-10-14 수요일 10:00 (한국)
  const now = Date.parse("2026-10-14T10:00:00+09:00");
  const hours = { weekly: [[], [], [], [], ["09:00", "19:00"], ["19:00"], []], daysOff: ["2026-10-16"] };
  it("opens two weeks from tomorrow and leaves a day to read", () => {
    const days = openDays(hours, new Set(["2026-10-22T10:00:00.000Z"]), now);
    expect(days).toHaveLength(14);
    expect(days[0]).toMatchObject({ date: "2026-10-15", weekday: "목", label: "10월 15일 목요일" });
    // 스물네 시간이 남지 않은 아침은 닫는다.
    expect(days[0].times.map((time) => time.open)).toEqual([false, true]);
    expect(days[1].times).toEqual([]);
    expect(days[7].times.map((time) => time.open)).toEqual([true, false]);
    expect(isOpen(days, "2026-10-15T19:00:00+09:00")).toBe(true);
    expect(isOpen(days, "2026-10-15T20:00:00+09:00")).toBe(false);
  });
  it("counts days in Korea wherever it runs", () => {
    expect(seoulDate(Date.parse("2026-12-31T16:00:00Z"))).toBe("2027-01-01");
    expect(slotLabel(Date.parse("2026-12-31T10:00:00Z"))).toBe("12월 31일 목요일 19:00");
  });
  it("uses the first paragraph, then programs in the order they were bought", () => {
    const programs = [
      { courseId: "a", title: "세 번", sessions: 3, minutes: 30 },
      { courseId: "b", title: "네 번", sessions: 4, minutes: 40 },
    ];
    expect(allowanceOf(programs, []).source).toBe("first");
    expect(allowanceOf(programs, [null, "a"])).toMatchObject({ courseId: "a", left: 2 });
    expect(allowanceOf(programs, [null, "a", "a", "a"])).toMatchObject({ courseId: "b", left: 4 });
    expect(allowanceOf([], [null]).source).toBe("none");
  });
  it("returns the price of the times not used", () => {
    expect([0, 1, 4, 5].map((used) => 220000 - usedWon(220000, 4, used))).toEqual([220000, 165000, 0, 0]);
    expect(100000 - usedWon(100000, 3, 1)).toBe(66667);
    expect(19000 - usedWon(19000, 0, 0)).toBe(19000);
  });
});
