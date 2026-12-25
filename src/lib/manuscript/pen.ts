import { isBlank, rowsOf, toCells, type Glyph, type Mark } from "./proof";

/** 원고지 한 칸은 100, 줄 사이의 고치는 자리는 34 다. 펜 선은 모두 이 눈금으로 그린다. */
export const CELL = 100;
export const GAP = 34;
export const PITCH = CELL + GAP;
/** 줄 사이에 적는 글씨의 한 글자 너비(칸 단위). */
const HAND = 0.35;

export type PenMark = {
  id: string;
  kind: Mark["kind"];
  /** 그리는 순서. */
  order: number;
  paths: string[];
  /** 줄 사이에 펜으로 적는 글과 자리(칸 단위). */
  hand: { text: string; x: number; row: number } | null;
  /** 누르는 자리(칸 단위). */
  areas: { x: number; row: number; width: number }[];
};

/** 같은 부호는 언제 그려도 같은 손놀림이 나오게 한다. */
function wobble(seed: string) {
  let value = 2166136261;
  for (const char of seed) value = Math.imul(value ^ char.charCodeAt(0), 16777619);
  return (range: number) => {
    value = Math.imul(value ^ (value >>> 15), 2246822507) ^ (value >>> 13);
    return (((value >>> 0) % 1000) / 1000 - 0.5) * 2 * range;
  };
}
type Wobble = ReturnType<typeof wobble>;
const n = (value: number) => Math.round(value * 10) / 10;

/** 곧게 그으려 한 손 선. */
function stroke(x1: number, y1: number, x2: number, y2: number, by: Wobble, range = 5) {
  const steps = Math.max(1, Math.round(Math.abs(x2 - x1) / 170));
  let path = `M${n(x1)} ${n(y1)}`;
  for (let i = 1; i <= steps; i += 1) {
    const x = x1 + ((x2 - x1) * i) / steps;
    const y = y1 + ((y2 - y1) * i) / steps + (i === steps ? 0 : by(range));
    const middle = x1 + ((x2 - x1) * (i - 0.5)) / steps;
    path += `Q${n(middle)} ${n((y1 + ((y2 - y1) * (i - 0.5)) / steps) + by(range))} ${n(x)} ${n(y)}`;
  }
  return path;
}
/** 빼라는 표시. 줄 끝에서 위로 말아 올린다. */
const curl = "c26 -4 58 -34 46 -62c-9 -20 -38 -14 -37 9c1 26 28 47 58 45";

/** 글자를 둥글게 두른다. */
function lasso(x1: number, x2: number, row: number, by: Wobble) {
  const top = row * PITCH + 3;
  const bottom = row * PITCH + CELL - 1;
  const [left, right] = [x1 * CELL + 3, x2 * CELL - 3];
  const r = 30;
  return (
    `M${n(left + r + by(8))} ${n(top + by(3))}` +
    `Q${n((left + right) / 2)} ${n(top - 6 + by(5))} ${n(right - r)} ${n(top + by(3))}` +
    `Q${right + 3} ${top + 2} ${right + 1} ${n((top + bottom) / 2 + by(6))}` +
    `Q${right + 2} ${bottom} ${n(right - r)} ${n(bottom + by(3))}` +
    `Q${n((left + right) / 2)} ${n(bottom + 6 + by(4))} ${n(left + r)} ${n(bottom + by(3))}` +
    `Q${left - 3} ${bottom} ${left - 1} ${n((top + bottom) / 2 + by(6))}` +
    `Q${left - 2} ${top + 1} ${n(left + r + 12)} ${n(top - 5)}`
  );
}
/** 넣을 자리. 줄 사이에서 글자 틈으로 내려 찍는다. */
const wedge = (x: number, row: number, by: Wobble) =>
  `M${n(x * CELL - 20 + by(3))} ${n(row * PITCH - GAP + 14)}L${n(x * CELL + by(2))} ${n(row * PITCH + 20)}L${n(x * CELL + 21 + by(3))} ${n(row * PITCH - GAP + 10)}`;

const spot = (index: number, cols: number) => ({ x: index % cols, row: Math.floor(index / cols) });

/** 부호 하나를 펜 선으로 바꾼다. 칸 수가 바뀌면 줄이 달라지므로 다시 그린다. */
export function drawMark(mark: Mark, order: number, cols: number, cells: readonly string[]): PenMark {
  const by = wobble(`${mark.id}:${mark.from}:${cols}`);
  // 낱말 앞뒤의 빈칸에는 줄을 긋지 않는다.
  let [first, last] = [mark.from, mark.to];
  while (first < last - 1 && isBlank(cells[first] ?? "")) first += 1;
  while (last > first + 1 && isBlank(cells[last - 1] ?? "")) last -= 1;
  const rows = rowsOf(first, last, cols);
  const areas = rows.map(({ row, start, end }) => ({ x: start, row, width: end - start }));
  const paths: string[] = [];
  let hand: PenMark["hand"] = null;
  const above = (x: number, row: number) => {
    const text = (mark.text ?? "").trim();
    const width = toCells(text).length * HAND;
    hand = { text, row, x: Math.max(0.05, Math.min(x, cols - width - 0.1)) };
  };

  if (mark.kind === "cut" || mark.kind === "swap") {
    rows.forEach(({ row, start, end }, i) => {
      const y = row * PITCH + 53 + by(4);
      const ending = i === rows.length - 1;
      const right = end * CELL - (ending ? 26 : 4);
      paths.push(stroke(start * CELL + 10, y + by(4), right, y + by(3), by) + (ending && mark.kind === "cut" ? curl : ""));
    });
    if (mark.kind === "swap") {
      const main = rows.toSorted((a, b) => b.end - b.start - (a.end - a.start))[0];
      const width = toCells((mark.text ?? "").trim()).length * HAND;
      above((main.start + main.end) / 2 - width / 2, main.row);
    }
  }
  if (mark.kind === "add") {
    const { x, row } = spot(mark.from, cols);
    paths.push(wedge(x, row, by));
    above(x + 0.3, row);
    areas.push({ x: Math.max(0, x - 0.5), row, width: 1 });
  }
  if (mark.kind === "move") {
    for (const { row, start, end } of rows) paths.push(lasso(start, end, row, by));
    const target = spot(mark.at ?? 0, cols);
    const back = (mark.at ?? 0) < mark.from;
    const edge = back ? rows[0] : rows.at(-1)!;
    const startX = (back ? edge.start + 0.4 : edge.end - 0.4) * CELL;
    const startY = edge.row * PITCH + (back ? 0 : CELL);
    const endX = target.x * CELL;
    const endY = target.row * PITCH - 4;
    // 줄 사이의 흰 자리로 지나가게 휜다.
    const lift = back ? -GAP * 0.9 : GAP * 0.9;
    paths.push(
      `M${n(startX)} ${n(startY)}C${n(startX - (back ? 30 : -30))} ${n(startY + lift)} ${n(endX + (startX > endX ? 60 : -60))} ${n(endY - GAP * 1.1)} ${n(endX)} ${n(endY + 22)}`,
      `M${n(endX - 17)} ${n(endY + 2)}L${n(endX)} ${n(endY + 24)}L${n(endX + 16)} ${n(endY - 1)}`,
    );
  }
  if (mark.kind === "note")
    for (const { row, start, end } of rows) {
      const y = row * PITCH + CELL + 8;
      const count = Math.max(2, (end - start) * 2);
      let path = `M${start * CELL + 8} ${n(y)}`;
      const step = ((end - start) * CELL - 16) / count;
      for (let i = 0; i < count; i += 1) path += `q${n(step / 2)} ${i % 2 ? 11 : -11} ${n(step)} ${n(by(1.5))}`;
      paths.push(path);
    }
  return { id: mark.id, kind: mark.kind, order, paths, hand, areas };
}

/** 붉은 칸. 줄마다 네모 칸이 이어지고 줄 사이는 비어 있다. */
export function gridPath(cols: number, rows: number) {
  let path = "";
  for (let row = 0; row < rows; row += 1) {
    const top = row * PITCH;
    path += `M0 ${top}H${cols * CELL}M0 ${top + CELL}H${cols * CELL}`;
    for (let col = 0; col <= cols; col += 1) path += `M${col * CELL} ${top}v${CELL}`;
  }
  return path;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** 고쳐지는 동안 글자 하나의 자리와 진하기. 앞 칸으로 당겨지고, 줄머리에서는 윗줄 끝으로 넘어간다. */
export function glyphAt({ from, to, wave, lifted }: Glyph, progress: number, cols: number, length: number) {
  const place = (index: number) => {
    const row = Math.floor(index / cols + 1e-6);
    const col = index - row * cols;
    const over = col - (cols - 1);
    if (over <= 0) return { x: col, y: row, opacity: 1 };
    return over < 0.5 ? { x: col, y: row, opacity: 1 - over * 2 } : { x: over - 1, y: row + 1, opacity: over * 2 - 1 };
  };
  if (from === null && to === null) return { x: 0, y: 0, opacity: 0 };
  if (from === null) {
    // 펜으로 적은 말은 앞뒤 글자가 자리를 잡을 무렵 제 칸에 활자로 앉는다.
    const start = 0.56 + 0.42 * (to! / Math.max(1, length));
    return { ...place(to!), opacity: ease(clamp((progress - start) / 0.16)) };
  }
  if (to === null) {
    const start = 0.02 + 0.2 * (from / Math.max(1, length));
    return { ...place(from), opacity: 1 - ease(clamp((progress - start) / 0.12)) };
  }
  const start = 0.16 + 0.42 * (wave / Math.max(1, length));
  const t = ease(clamp((progress - start) / 0.42));
  const at = place(from + (to - from) * t);
  return lifted ? { ...at, y: at.y - 0.55 * Math.sin(Math.PI * t) } : at;
}
