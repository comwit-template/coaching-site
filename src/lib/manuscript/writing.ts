import { SHEET_CELLS, toCells } from "./proof";

/** 원고지에 남길 수 있는 글. 커서 앞에서 막 넣은 글자부터 덜어 뒤에 있던 글은 다치지 않게 한다. */
export function fitSheet(raw: string, caret: number, limit = SHEET_CELLS) {
  const head = toCells(raw.slice(0, caret));
  const all = toCells(raw);
  const over = Math.max(0, all.length - limit);
  if (!over) return { text: all.join(""), caret: head.join("").length, dropped: 0 };
  // 글자가 커서에서 이어 붙어 한 칸이 되는 일이 있어 뒤쪽은 전체에서 센다.
  const tail = all.slice(head.length);
  const kept = head.slice(0, Math.max(0, head.length - over));
  const rest = tail.slice(0, limit - kept.length);
  return { text: [...kept, ...rest].join(""), caret: kept.join("").length, dropped: over };
}

/** 글자 위치(UTF-16)를 칸 번호로. */
export const cellAt = (text: string, offset: number) => toCells(text.slice(0, offset)).length;
/** 칸 번호를 글자 위치로. */
export const offsetOf = (cells: readonly string[], index: number) => cells.slice(0, index).join("").length;

const DRAFT = "fair-copy:draft";
/** 쓰던 문단. 첫 화면에서 적기 시작해 보내기 화면에서 이어 쓴다. 이 브라우저에만 남는다. */
export function readDraft(): string {
  try {
    return localStorage.getItem(DRAFT) ?? "";
  } catch {
    return "";
  }
}
export function saveDraft(text: string) {
  try {
    if (text) localStorage.setItem(DRAFT, text);
    else localStorage.removeItem(DRAFT);
  } catch {
    // 저장을 막은 브라우저에서는 이 화면에서만 기억한다.
  }
}
