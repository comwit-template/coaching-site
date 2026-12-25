"use client";

import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { CELL, GAP, PITCH, drawMark, glyphAt, gridPath } from "@/lib/manuscript/pen";
import { markNames, markSummary, type Proof } from "@/lib/manuscript/proof";
import { cn } from "@/lib/utils/cn";

const WIDE = 20;
const NARROW = 10;
type Cols = 10 | 20;

/** 붉은 칸만 있는 빈 원고지. */
export function SheetGrid({ cols, rows }: { cols: number; rows: number }) {
  return (
    <svg
      className="sheet-grid"
      data-cols={cols}
      viewBox={`0 0 ${cols * CELL} ${rows * PITCH - GAP}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={gridPath(cols, rows)} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export type ProofSheetHandle = {
  /** 0 은 고친 자국, 1 은 고친 글. 스크롤에 맞춰 그릴 때 쓴다. */
  paint(progress: number): void;
};

/**
 * 원고지 한 장. 활자, 붉은 칸, 파란 펜을 모두 실제 요소로 그린다.
 * 눈으로 보는 칸은 화면 읽기에서 빼고, 문장은 따로 한 번만 읽힌다.
 */
export function ProofSheet({
  proof,
  cols,
  minRows = 0,
  view = "marked",
  active = null,
  onPick,
  numbered = false,
  silent = false,
  draw = false,
  className,
  children,
  ref,
}: {
  proof: Proof;
  /** 칸 수를 못 박는다. 비우면 넓은 화면 20칸, 휴대폰 10칸이다. */
  cols?: Cols;
  minRows?: number;
  view?: "marked" | "clean";
  active?: string | null;
  onPick?: (id: string) => void;
  numbered?: boolean;
  /** 같은 글을 다른 칸 수로 한 장 더 그릴 때 화면 읽기에서 뺀다. */
  silent?: boolean;
  /** 처음 나타날 때 펜이 차례로 지나간다. */
  draw?: boolean;
  className?: string;
  children?: ReactNode;
  ref?: Ref<ProofSheetHandle>;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  const progress = useRef(view === "clean" ? 1 : 0);
  const layouts = useMemo(
    () =>
      (cols ? [cols] : ([WIDE, NARROW] as const)).map((count) => ({
        cols: count,
        rows: Math.max(Math.ceil((minRows * WIDE) / (cols ? WIDE : count)), Math.ceil(Math.max(proof.cells.length, proof.cleanLength) / count), 1),
        marks: proof.marks.map((mark, order) => drawMark(mark, order, count, proof.cells)),
      })),
    [proof, cols, minRows],
  );

  const paint = useMemo(
    () => (value: number) => {
      const element = sheet.current;
      if (!element) return;
      progress.current = value;
      const count = Number(getComputedStyle(element).getPropertyValue("--cols")) || WIDE;
      element.style.setProperty("--p", String(value));
      element.dataset.state = value <= 0.001 ? "marked" : value >= 0.999 ? "clean" : "moving";
      const glyphs = element.querySelectorAll<HTMLElement>("[data-glyph]");
      proof.glyphs.forEach((glyph, i) => {
        const node = glyphs[i];
        if (!node) return;
        const at = glyphAt(glyph, value, count, proof.cells.length);
        node.style.transform = `translate(${at.x * 100}%, ${(at.y * PITCH) / (CELL / 100)}%)`;
        node.style.opacity = String(Math.round(at.opacity * 1000) / 1000);
      });
    },
    [proof],
  );
  useImperativeHandle(ref, () => ({ paint }), [paint]);

  // 단추로 바꿀 때는 스스로 움직인다. 움직임을 줄인 기기에서는 바로 바뀐다.
  useLayoutEffect(() => {
    if (ref) return;
    const goal = view === "clean" ? 1 : 0;
    const from = progress.current;
    if (Math.abs(goal - from) < 0.001) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return paint(goal);
    let frame = 0;
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / 1500);
      paint(from + (goal - from) * t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [view, paint, ref]);
  // 화면을 돌리거나 넓히면 칸 수가 바뀐다. 직접 옮긴 글자만 다시 놓는다.
  useEffect(() => {
    const element = sheet.current;
    if (!element) return;
    const watch = new ResizeObserver(() => {
      if (element.dataset.state) paint(progress.current);
    });
    watch.observe(element);
    return () => watch.disconnect();
  }, [paint]);

  // 글자의 첫 자리는 처음 연 모습으로 정하고, 그 뒤로는 paint 가 옮긴다.
  const [still] = useState(view === "clean");
  return (
    <div className={cn("sheet-box", className)} data-fixed={cols} data-draw={draw || undefined}>
      {silent ? null : (
        <div className="sr-only">
          <p>{view === "clean" ? proof.clean : proof.original}</p>
          {/* 스크롤로 고쳐지는 원고는 눈으로 보는 때를 알 수 없어 두 글을 이어 읽는다. */}
          {ref ? <p>고친 글. {proof.clean}</p> : null}
        </div>
      )}
      <div
        ref={sheet}
        className="sheet"
        data-view={view}
        style={
          {
            "--rows-wide": layouts.find((item) => item.cols === WIDE)?.rows,
            "--p": still ? 1 : 0,
            "--rows-narrow": layouts.find((item) => item.cols === NARROW)?.rows,
          } as CSSProperties
        }
      >
        {layouts.map((layout) => (
          <SheetGrid key={layout.cols} cols={layout.cols} rows={layout.rows} />
        ))}
        <div className="sheet-type" aria-hidden="true">
          {proof.glyphs.map((glyph) => {
            const index = still ? glyph.to : glyph.from;
            return (
              <span
                key={glyph.key}
                data-glyph
                data-mark={glyph.mark === active && active ? "" : undefined}
                data-lifted={glyph.lifted || undefined}
                style={{ "--i": index ?? glyph.from ?? glyph.to ?? 0, opacity: index === null ? 0 : undefined } as CSSProperties}
              >
                {glyph.char}
              </span>
            );
          })}
        </div>
        {layouts.map((layout) => (
          <div key={layout.cols} className="sheet-pen" data-cols={layout.cols} aria-hidden={onPick ? undefined : true}>
            <svg viewBox={`0 0 ${layout.cols * CELL} ${layout.rows * PITCH - GAP}`} preserveAspectRatio="none" aria-hidden="true">
              {layout.marks.map((mark) => (
                <g key={mark.id} data-kind={mark.kind} data-active={mark.id === active || undefined} style={{ "--n": mark.order } as CSSProperties}>
                  {mark.paths.map((path, i) => (
                    <path key={i} d={path} pathLength={1} style={{ "--k": i } as CSSProperties} />
                  ))}
                </g>
              ))}
            </svg>
            {layout.marks.map((mark) =>
              mark.hand ? (
                <span
                  key={mark.id}
                  className="sheet-hand"
                  aria-hidden="true"
                  data-active={mark.id === active || undefined}
                  style={{ "--x": mark.hand.x, "--row": mark.hand.row, "--n": mark.order } as CSSProperties}
                >
                  {mark.hand.text}
                </span>
              ) : null,
            )}
            {onPick
              ? layout.marks.map((mark, i) => {
                  const last = mark.areas.at(-1)!;
                  return (
                    <span key={mark.id}>
                      {mark.areas.slice(0, -1).map((area) => (
                        <span
                          key={area.row}
                          className="sheet-spot"
                          aria-hidden="true"
                          onClick={() => onPick(mark.id)}
                          style={{ "--x": area.x, "--row": area.row, "--w": area.width } as CSSProperties}
                        />
                      ))}
                      <button
                        type="button"
                        className="sheet-spot"
                        aria-pressed={mark.id === active}
                        aria-label={`${i + 1}. ${markNames[mark.kind]}, ${markSummary(proof.marks[i], proof.cells)}`}
                        onClick={() => onPick(mark.id)}
                        style={{ "--x": last.x, "--row": last.row, "--w": last.width } as CSSProperties}
                      >
                        {numbered ? <i aria-hidden="true">{i + 1}</i> : null}
                      </button>
                    </span>
                  );
                })
              : null}
          </div>
        ))}
        {children}
      </div>
    </div>
  );
}
