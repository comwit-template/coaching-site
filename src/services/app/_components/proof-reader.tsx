"use client";

import { useMemo, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { ProofSheet } from "@/lib/components/proof-sheet";
import { markNames, markSummary, readProof, type Mark } from "@/lib/manuscript/proof";

/**
 * 고친 원고를 읽는 자리. 부호나 목록을 누르면 고친 이유가 열리고, 단추 하나로 고친 글만 남긴다.
 * 넓은 화면은 옆에 이유 목록이, 휴대폰은 아래에 한 장씩 넘기는 이유가 붙는다.
 */
export function ProofReader({ body, marks, minRows = 0, children }: { body: string; marks: Mark[]; minRows?: number; children?: React.ReactNode }) {
  const proof = useMemo(() => readProof(body, marks), [body, marks]);
  const [view, setView] = useState<"marked" | "clean">("marked");
  const [active, setActive] = useState<string | null>(null);
  const index = proof.marks.findIndex((mark) => mark.id === active);
  const mark = proof.marks[index];
  const step = (by: number) => {
    const next = index < 0 ? (by > 0 ? 0 : proof.marks.length - 1) : (index + by + proof.marks.length) % proof.marks.length;
    setActive(proof.marks[next].id);
  };
  const pick = (id: string) => setActive(id === active ? null : id);
  return (
    <div className="reader" data-view={view}>
      <div className="reader-main">
        <div className="reader-bar">
          {proof.marks.length > 0 ? <div className="reader-switch" role="group" aria-label="보는 방법">
            <button type="button" aria-pressed={view === "marked"} onClick={() => setView("marked")}>
              교정 부호
            </button>
            <button
              type="button"
              aria-pressed={view === "clean"}
              onClick={() => {
                setActive(null);
                setView("clean");
              }}
            >
              고친 글만
            </button>
          </div> : <span>원문</span>}
          <p>
            {proof.cells.length}자{view === "clean" ? ` → ${proof.cleanLength}자` : ""}
          </p>
        </div>
        <ProofSheet proof={proof} minRows={minRows} view={view} active={active} onPick={pick} numbered />
      </div>
      <div className="reader-side">
        {children}
        {proof.marks.length ? (
          <ol className="reader-reasons">
            {proof.marks.map((item, i) => (
              <li key={item.id} data-active={item.id === active || undefined}>
                <button type="button" aria-expanded={item.id === active} onClick={() => (setView("marked"), pick(item.id))}>
                  <i aria-hidden="true">{i + 1}</i>
                  <span>
                    <b>{markNames[item.kind]}</b> {markSummary(item, proof.cells)}
                  </span>
                </button>
                {item.id === active ? <p>{item.reason}</p> : null}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      {proof.marks.length && view === "marked" ? (
        <div className="reader-card" role="region" aria-label="고친 이유">
          <button type="button" aria-label="앞의 이유" onClick={() => step(-1)}>
            <ChevronLeftIcon aria-hidden="true" />
          </button>
          <div aria-live="polite">
            {mark ? (
              <>
                <p>
                  <i aria-hidden="true">{index + 1}</i>
                  <b>{markNames[mark.kind]}</b> {markSummary(mark, proof.cells)}
                </p>
                <p>{mark.reason}</p>
              </>
            ) : (
              <p>파란 교정 부호를 누르면 수정 이유를 볼 수 있습니다.</p>
            )}
          </div>
          <button type="button" aria-label="다음 이유" onClick={() => step(1)}>
            <ChevronRightIcon aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
