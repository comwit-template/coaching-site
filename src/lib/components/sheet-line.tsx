import type { CSSProperties } from "react";
import { toCells } from "@/lib/manuscript/proof";
import { SheetGrid } from "./proof-sheet";

/** 원고지 한 줄에 적은 제목. 넓은 화면은 스무 칸, 휴대폰은 열 칸이라 길면 다음 줄로 넘어간다. */
export function SheetLine({ text, as: Tag = "h1" }: { text: string; as?: "h1" | "h2" | "p" }) {
  const cells = toCells(text);
  const rows = { 20: Math.max(1, Math.ceil(cells.length / 20)), 10: Math.max(1, Math.ceil(cells.length / 10)) };
  return (
    <div className="sheet-box sheet-line">
      <Tag className="sr-only">{text}</Tag>
      <div className="sheet" aria-hidden="true" style={{ "--rows-wide": rows[20], "--rows-narrow": rows[10] } as CSSProperties}>
        <SheetGrid cols={20} rows={rows[20]} />
        <SheetGrid cols={10} rows={rows[10]} />
        <div className="sheet-type">
          {cells.map((cell, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties}>
              {cell}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
