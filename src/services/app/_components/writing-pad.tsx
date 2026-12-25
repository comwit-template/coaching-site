"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { SheetGrid } from "@/lib/components/proof-sheet";
import { PITCH, CELL } from "@/lib/manuscript/pen";
import { SHEET_CELLS, isBlank, toCells } from "@/lib/manuscript/proof";
import { cellAt, fitSheet, offsetOf } from "@/lib/manuscript/writing";
import { cn } from "@/lib/utils/cn";

const WIDE_ROWS = SHEET_CELLS / 20;
/** 휴대폰은 열두 줄로 시작해 쓰는 만큼 늘어난다. */
const NARROW_ROWS = 12;

/**
 * 칸마다 한 자씩 들어가는 원고지. 실제 입력은 보이지 않는 `textarea` 하나가 받고, 칸과 커서는 그 값을 따라 그린다.
 * 한글을 조합하는 동안에는 값을 건드리지 않는다. 그래야 자모가 흩어지지 않는다.
 */
export function WritingPad({
  value,
  onChange,
  placeholder,
  className,
  describedBy,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  describedBy?: string;
}) {
  const field = useRef<HTMLTextAreaElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const composing = useRef(false);
  const dragFrom = useRef<number | null>(null);
  const goal = useRef<number | null>(null);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [focused, setFocused] = useState(false);
  const [joining, setJoining] = useState(false);
  const [notice, setNotice] = useState("");
  const cells = useMemo(() => toCells(value), [value]);
  const count = Math.min(cells.length, SHEET_CELLS);

  const follow = () => {
    const input = field.current;
    if (!input) return;
    setRange([cellAt(input.value, input.selectionStart), cellAt(input.value, input.selectionEnd)]);
  };
  // 값을 다듬으면 브라우저가 커서를 끝으로 보낸다. 그리기 전에 제자리로 돌려놓는다.
  useLayoutEffect(() => {
    const input = field.current;
    if (!input || goal.current === null) return;
    input.setSelectionRange(goal.current, goal.current);
    goal.current = null;
    setRange([cellAt(input.value, input.selectionStart), cellAt(input.value, input.selectionEnd)]);
  }, [value]);
  useEffect(() => {
    const watch = () => {
      if (document.activeElement === field.current) follow();
    };
    document.addEventListener("selectionchange", watch);
    return () => document.removeEventListener("selectionchange", watch);
  }, []);

  const settle = (raw: string, caret: number) => {
    const next = fitSheet(raw, caret);
    setNotice(next.dropped ? `${SHEET_CELLS}자까지 담을 수 있어요. ${next.dropped}자는 넣지 않았어요.` : "");
    if (next.text !== raw) goal.current = next.caret;
    // 다듬은 값이 전과 같으면 다시 그리지 않으므로 입력칸을 직접 되돌린다.
    if (next.text === value && field.current && field.current.value !== value) {
      field.current.value = value;
      field.current.setSelectionRange(next.caret, next.caret);
      goal.current = null;
    }
    onChange(next.text);
    follow();
  };
  const insert = (text: string) => {
    const input = field.current;
    if (!input || !text) return;
    const { selectionStart: from, selectionEnd: to } = input;
    const raw = input.value.slice(0, from) + text + input.value.slice(to);
    const next = fitSheet(raw, from + text.length);
    setNotice(next.dropped ? `${SHEET_CELLS}자까지 담을 수 있어요. ${next.dropped}자는 넣지 않았어요.` : "");
    goal.current = next.caret;
    onChange(next.text);
    input.focus({ preventScroll: true });
  };
  const select = (from: number, to: number) => {
    const input = field.current;
    if (!input) return;
    const [start, end] = from <= to ? [from, to] : [to, from];
    input.focus({ preventScroll: true });
    input.setSelectionRange(offsetOf(cells, start), offsetOf(cells, end), from <= to ? "forward" : "backward");
    follow();
  };
  const cols = () => Number(sheet.current && getComputedStyle(sheet.current).getPropertyValue("--cols")) || 20;

  /** 누른 자리에서 가장 가까운 글자 틈. */
  const near = (event: PointerEvent<HTMLElement>, whole = false) => {
    const box = sheet.current!.getBoundingClientRect();
    const across = cols();
    const cell = box.width / across;
    const row = Math.max(0, Math.floor((event.clientY - box.top) / ((cell * PITCH) / CELL)));
    const col = (event.clientX - box.left) / cell;
    const index = row * across + Math.min(across, Math.max(0, whole ? Math.floor(col) : Math.round(col)));
    return Math.min(count, index);
  };
  const press = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    // 손가락은 스크롤과 헷갈리지 않게 떼었을 때(click) 커서를 놓는다.
    if (event.pointerType !== "mouse") return;
    event.preventDefault();
    if (event.detail === 2) {
      const at = Math.min(count - 1, near(event, true));
      let [from, to] = [at, at + 1];
      while (from > 0 && !isBlank(cells[from - 1])) from -= 1;
      while (to < count && !isBlank(cells[to])) to += 1;
      if (count) select(from, to);
      return;
    }
    const at = near(event);
    const from = event.shiftKey ? range[0] : at;
    dragFrom.current = from;
    event.currentTarget.setPointerCapture(event.pointerId);
    select(from, at);
  };
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (dragFrom.current !== null) select(dragFrom.current, near(event));
  };

  const keys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const input = event.currentTarget;
    if (event.key === "Enter") return event.preventDefault();
    const vertical = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    const edge = event.key === "Home" || event.key === "End";
    if ((!vertical && !edge) || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    const across = cols();
    const backward = input.selectionDirection === "backward";
    const [head, tail] = backward ? [range[0], range[1]] : [range[1], range[0]];
    const row = Math.floor(head / across);
    const next = edge
      ? event.key === "Home"
        ? row * across
        : Math.min(count, row * across + across - 1)
      : Math.min(count, Math.max(0, head + vertical * across));
    select(event.shiftKey ? tail : next, next);
  };

  const caret = range[1];
  const last = caret >= SHEET_CELLS;
  const narrowRows = Math.min(20, Math.max(NARROW_ROWS, Math.ceil((count + 1) / 10)));
  const hint = toCells(placeholder);
  return (
    <div className={cn("pad", className)}>
      <div className="sheet-box">
        <div
          ref={sheet}
          className="sheet pad-sheet"
          data-focus={focused || undefined}
          style={{ "--rows-wide": WIDE_ROWS, "--rows-narrow": narrowRows } as CSSProperties}
          onPointerDown={press}
          onPointerMove={drag}
          onPointerUp={() => (dragFrom.current = null)}
          onPointerCancel={() => (dragFrom.current = null)}
          onClick={(event) => {
            if ((event.nativeEvent as globalThis.PointerEvent).pointerType !== "mouse") {
              const at = near(event as unknown as PointerEvent<HTMLElement>);
              select(at, at);
            }
          }}
        >
          <SheetGrid cols={20} rows={WIDE_ROWS} />
          <SheetGrid cols={10} rows={narrowRows} />
          <div className="sheet-type" aria-hidden="true">
            {cells.length === 0
              ? hint.map((cell, i) => (
                  <span key={i} data-hint="" style={{ "--i": i } as CSSProperties}>
                    {cell}
                  </span>
                ))
              : cells.slice(0, SHEET_CELLS).map((cell, i) => (
                  <span
                    key={i}
                    data-picked={(i >= range[0] && i < range[1] && focused) || undefined}
                    data-joining={(joining && i === caret - 1) || undefined}
                    style={{ "--i": i } as CSSProperties}
                  >
                    {cell}
                  </span>
                ))}
            {focused && range[0] === range[1] ? (
              <span className="pad-caret" key={`caret-${caret}`} data-end={last || undefined} style={{ "--i": last ? SHEET_CELLS - 1 : caret } as CSSProperties} />
            ) : null}
          </div>
          <textarea
            ref={field}
            className="pad-field"
            aria-label="원고"
            aria-describedby={describedBy}
            value={value}
            rows={1}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="done"
            style={{ "--i": last ? SHEET_CELLS - 1 : caret } as CSSProperties}
            onChange={(event) => {
              const { value: raw, selectionStart } = event.target;
              if (composing.current) {
                onChange(raw);
                follow();
              } else settle(raw, selectionStart);
            }}
            onCompositionStart={() => {
              composing.current = true;
              setJoining(true);
            }}
            onCompositionEnd={(event) => {
              composing.current = false;
              setJoining(false);
              const input = event.currentTarget;
              settle(input.value, input.selectionStart);
            }}
            onKeyDown={keys}
            onFocus={() => {
              setFocused(true);
              follow();
            }}
            onBlur={() => {
              composing.current = false;
              setJoining(false);
              setFocused(false);
            }}
          />
        </div>
      </div>
      <div className="pad-foot">
        <span>
          <button
            type="button"
            onClick={async () => {
              try {
                insert(await navigator.clipboard.readText());
              } catch {
                field.current?.focus();
                setNotice("브라우저가 붙여넣기를 막았어요. 자판의 붙여넣기를 써 주세요.");
              }
            }}
          >
            붙여넣기
          </button>
          {count ? (
            <button
              type="button"
              onClick={() => {
                goal.current = 0;
                setNotice("");
                onChange("");
                field.current?.focus({ preventScroll: true });
              }}
            >
              비우기
            </button>
          ) : null}
        </span>
        <p role="status">{notice}</p>
        <p className="pad-count" id={describedBy}>
          <span className="sr-only">지금 </span>
          {count}
          <span className="sr-only">자, 모두</span>
          <span aria-hidden="true"> / </span>
          {SHEET_CELLS}자
        </p>
      </div>
    </div>
  );
}
