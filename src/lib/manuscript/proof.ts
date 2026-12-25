/**
 * 원고 한 문단과 교정 부호. 화면, 견본, 관리자, 서버가 같은 규칙으로 읽는다.
 * 글은 칸(보이는 한 글자)으로 나눠 세고, 부호는 원문의 칸 번호로 적는다.
 */

/** 한 번에 보내는 글의 길이. 스무 칸 열 줄 원고지 한 장이다. */
export const SHEET_CELLS = 200;

export type MarkKind = "cut" | "swap" | "add" | "move" | "note";
export type Mark = {
  id: string;
  kind: MarkKind;
  /** 부호가 걸린 첫 칸과 끝 칸의 다음. 넣기는 둘이 같다. */
  from: number;
  to: number;
  /** 바꾸거나 넣는 글. */
  text?: string;
  /** 옮길 자리. 이 칸 앞에 들어간다. */
  at?: number;
  /** 고친 이유. 누르면 읽는다. */
  reason: string;
};

export const markNames: Record<MarkKind, string> = {
  cut: "지움",
  swap: "바꿈",
  add: "넣음",
  move: "옮김",
  note: "메모",
};

const segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("ko") : null;

/** 글을 칸으로 나눈다. 맥에서 붙여 넣은 풀어진 한글은 합치고, 줄바꿈과 탭은 빈칸 하나로 친다. */
export function toCells(text: string): string[] {
  const line = text.normalize("NFC").replaceAll(/[\r\n\t\u2028\u2029]+/g, " ").replaceAll(/[\u200b\ufeff]/g, "");
  return segmenter ? Array.from(segmenter.segment(line), (part) => part.segment) : Array.from(line);
}
export const isBlank = (cell: string) => /^\s*$/.test(cell);

/** 부호를 앞에서부터 늘어놓고 잘못된 것을 짚는다. 관리자에게 보일 말로 던진다. */
export function checkMarks(length: number, marks: readonly Mark[]): Mark[] {
  const sorted = marks.toSorted((a, b) => a.from - b.from || a.to - b.to);
  let edge = 0;
  for (const mark of sorted) {
    const name = markNames[mark.kind];
    if (!Number.isInteger(mark.from) || !Number.isInteger(mark.to) || mark.from < 0 || mark.to > length || mark.to < mark.from)
      throw new Error(`${name} 부호가 글 밖에 있어요.`);
    if (mark.kind !== "add" && mark.to === mark.from) throw new Error(`${name} 부호가 걸린 글자가 없어요.`);
    if ((mark.kind === "swap" || mark.kind === "add") && !mark.text?.trim()) throw new Error(`${name} 부호에 새로 쓸 글을 적어 주세요.`);
    if (mark.kind === "move" && (mark.at === undefined || !Number.isInteger(mark.at) || mark.at < 0 || mark.at > length || (mark.at >= mark.from && mark.at <= mark.to)))
      throw new Error("옮길 자리를 다시 골라 주세요.");
    // 메모는 다른 부호와 겹쳐도 된다. 나머지는 한 글자에 하나만 건다.
    if (mark.kind === "note") continue;
    if (mark.from < edge) throw new Error("부호가 겹쳤어요. 한 글자에는 하나만 걸 수 있어요.");
    edge = Math.max(edge, mark.to);
  }
  for (const mark of sorted)
    if (mark.kind === "move")
      for (const other of sorted)
        if (other !== mark && other.kind !== "note" && other.kind !== "add" && mark.at! > other.from && mark.at! < other.to)
          throw new Error("옮길 자리가 다른 부호 안에 있어요.");
  return sorted;
}

export type Glyph = {
  key: string;
  char: string;
  /** 원문의 칸. 펜으로 새로 쓴 글자는 null. */
  from: number | null;
  /** 고친 글의 칸. 지운 글자는 null. */
  to: number | null;
  mark: string | null;
  /** 함께 움직이는 말의 첫 칸. 이어진 글자가 벌어지지 않게 한 번에 출발한다. */
  wave: number;
  /** 옮긴 말은 줄 사이로 지나간다. */
  lifted: boolean;
};
export type Proof = {
  cells: string[];
  marks: Mark[];
  glyphs: Glyph[];
  original: string;
  clean: string;
  cleanLength: number;
};

/** 원문의 글자가 고친 글의 어느 칸으로 가는지 정한다. */
export function readProof(body: string, input: readonly Mark[]): Proof {
  const cells = toCells(body);
  const marks = checkMarks(cells.length, input);
  type Piece = Pick<Glyph, "key" | "char" | "from" | "mark"> & { gone: boolean };
  const own = (from: number, to: number, mark: string | null, gone = false): Piece[] =>
    cells.slice(from, to).map((char, i) => ({ key: `c${from + i}`, char, from: from + i, mark, gone }));
  const pen = (mark: Mark): Piece[] =>
    toCells(mark.text ?? "").map((char, i) => ({ key: `p${mark.id}-${i}`, char, from: null, mark: mark.id, gone: false }));

  const pieces: Piece[] = [];
  const working = marks.filter((mark) => mark.kind !== "note");
  const arrivals = (index: number) =>
    working.filter((mark) => mark.kind === "move" && mark.at === index).flatMap((mark) => own(mark.from, mark.to, mark.id));
  for (let index = 0; index <= cells.length; index += 1) {
    pieces.push(...arrivals(index));
    for (const mark of working) if (mark.kind === "add" && mark.from === index) pieces.push(...pen(mark));
    if (index === cells.length) break;
    const mark = working.find((item) => item.kind !== "add" && index >= item.from && index < item.to);
    if (!mark) {
      pieces.push(...own(index, index + 1, null));
      continue;
    }
    if (mark.kind === "move") continue;
    pieces.push(...own(index, index + 1, mark.id, true));
    if (mark.kind === "swap" && index === mark.to - 1) pieces.push(...pen(mark));
  }

  // 낱말을 빼고 나면 빈칸이 겹친다. 이어진 빈칸은 하나만 남기고 끝의 빈칸은 버린다. 글머리의 들여쓰기는 둔다.
  const kept: Piece[] = [];
  for (const piece of pieces) {
    if (piece.gone) continue;
    if (isBlank(piece.char) && kept.length > 0 && isBlank(kept.at(-1)!.char)) continue;
    if (isBlank(piece.char) && kept.length === 0 && piece.from !== 0) continue;
    kept.push(piece);
  }
  while (kept.length > 0 && isBlank(kept.at(-1)!.char)) kept.pop();
  const place = new Map(kept.map((piece, index) => [piece.key, index]));
  const moved = new Set(marks.filter((mark) => mark.kind === "move").map((mark) => mark.id));
  let previous: Glyph | null = null;
  const glyphs = pieces.map(({ gone: _gone, ...piece }) => {
    const to = place.get(piece.key) ?? null;
    const together: boolean =
      previous !== null && piece.from !== null && previous.from === piece.from - 1 && to !== null && previous.to === to - 1;
    const glyph: Glyph = { ...piece, to, wave: together ? previous!.wave : (piece.from ?? to ?? 0), lifted: moved.has(piece.mark ?? "") };
    previous = glyph;
    return glyph;
  });
  return {
    cells,
    marks,
    glyphs,
    original: cells.join("").trim(),
    clean: kept.map((piece) => piece.char).join("").trim(),
    cleanLength: kept.length,
  };
}

/** 견본을 적을 때 쓴다. 칸 번호 대신 원문에 나오는 말로 부호를 건다. */
export type MarkDraft = {
  kind: MarkKind;
  /** 부호를 걸 말. 넣기는 이 말 바로 앞에 들어간다. */
  find: string;
  text?: string;
  /** 옮기기. 이 말 앞으로 간다. */
  before?: string;
  reason: string;
};
export function draftMarks(body: string, drafts: readonly MarkDraft[]): Mark[] {
  const cells = toCells(body);
  const locate = (word: string) => {
    const part = toCells(word);
    const index = cells.findIndex((_, start) => part.every((char, i) => cells[start + i] === char));
    if (index < 0) throw new Error(`원고에 없는 말이에요: ${word}`);
    return [index, index + part.length] as const;
  };
  return checkMarks(
    cells.length,
    drafts.map((draft, i) => {
      const [from, to] = locate(draft.find);
      return {
        id: `m${i + 1}`,
        kind: draft.kind,
        from,
        to: draft.kind === "add" ? from : to,
        ...(draft.text ? { text: draft.text } : {}),
        ...(draft.before ? { at: locate(draft.before)[0] } : {}),
        reason: draft.reason,
      };
    }),
  );
}

/** 부호가 걸린 말. 앞에 「지움」 같은 이름을 붙여 쓴다. */
export function markSummary(mark: Mark, cells: readonly string[]): string {
  const word = cells.slice(mark.from, mark.to).join("").trim();
  if (mark.kind === "swap") return `“${word}” → “${mark.text?.trim()}”`;
  if (mark.kind === "add") return `“${mark.text?.trim()}”`;
  return `“${word}”`;
}

/** 이어지는 칸을 줄마다 나눈다. */
export function rowsOf(from: number, to: number, cols: number) {
  const rows: { row: number; start: number; end: number }[] = [];
  for (let index = from; index < to; ) {
    const row = Math.floor(index / cols);
    const end = Math.min(to, (row + 1) * cols);
    rows.push({ row, start: index - row * cols, end: end - row * cols });
    index = end;
  }
  return rows;
}

/** 원고를 고쳐 쓰면 바뀐 자리 앞뒤의 부호는 제자리를 찾아가고, 바뀐 말에 걸린 부호는 빠진다. */
export function shiftMarks(marks: readonly Mark[], before: string, after: string): Mark[] {
  const [old, next] = [toCells(before), toCells(after)];
  let head = 0;
  while (head < old.length && head < next.length && old[head] === next[head]) head += 1;
  let tail = 0;
  while (tail < old.length - head && tail < next.length - head && old[old.length - 1 - tail] === next[next.length - 1 - tail]) tail += 1;
  const end = old.length - tail;
  const by = next.length - old.length;
  const move = (index: number) => (index <= head ? index : index >= end ? index + by : null);
  return marks.flatMap((mark) => {
    const from = move(mark.from);
    const to = move(mark.to);
    const at = mark.at === undefined ? undefined : move(mark.at);
    const touched = mark.from < end && mark.to > head && !(mark.to <= head || mark.from >= end);
    if (from === null || to === null || at === null || touched || (mark.kind !== "add" && to <= from)) return [];
    return { ...mark, from, to, ...(at === undefined ? {} : { at }) };
  });
}
