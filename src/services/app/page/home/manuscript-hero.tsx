"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { Button } from "@/lib/components/ui/button";
import { ProofSheet, type ProofSheetHandle } from "@/lib/components/proof-sheet";
import { readProof, SHEET_CELLS } from "@/lib/manuscript/proof";
import { siteInfo } from "@/lib/site-info";
import type { ProofView } from "@/lib/course";
import { FIRST_MINUTES } from "@/lib/manuscript/desk";

const memos = [
  { href: "/samples", label: "교정 사례" },
  { href: "/courses", label: "과정과 가격" },
];

/**
 * 화면을 채운 원고지 한 장. 내리는 만큼 지운 글자가 사라지고 남은 글자가 앞 칸으로 당겨진다.
 * 넓은 화면은 스무 칸 열 줄, 휴대폰은 열 칸 열두 줄 원고를 따로 쓴다.
 */
export function ManuscriptHero({ wide, phone }: { wide: ProofView; phone: ProofView }) {
  const track = useRef<HTMLElement>(null);
  const sheets = useRef<(ProofSheetHandle | null)[]>([]);
  const draw = useRef<(progress: number) => void>(() => {});
  const fixed = useRef(0);
  const counters = useRef<(HTMLElement | null)[]>([]);
  const proofs = useMemo(() => [readProof(wide.body, wide.marks), readProof(phone.body, phone.marks)] as const, [wide, phone]);

  useEffect(() => {
    const section = track.current;
    if (!section) return;
    draw.current = (progress) => {
      for (const sheet of sheets.current) sheet?.paint(progress);
      counters.current.forEach((counter, i) => {
        const { cells, cleanLength } = proofs[i];
        if (counter) counter.textContent = `${Math.round(cells.length + (cleanLength - cells.length) * progress)}자`;
      });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const paper = section.firstElementChild!.getBoundingClientRect().height;
      const length = Math.max(1, height - paper);
      // 종이가 화면보다 길면 끝까지 본 다음부터 센다.
      const lead = Math.max(0, paper - innerHeight);
      draw.current(Math.min(1, Math.max(0, (-top - lead) / (length * 0.86))));
    };
    const request = () => {
      frame ||= requestAnimationFrame(measure);
    };
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    if (scrollY > 0) request();
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
    };
  }, [proofs]);

  const finish = () => {
    const section = track.current;
    if (!section) return;
    // 움직임을 줄인 기기에서는 내려가지 않고 그 자리에서 바꾼다.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fixed.current = fixed.current ? 0 : 1;
      draw.current(fixed.current);
      return;
    }
    const bottom = section.getBoundingClientRect().bottom + scrollY - innerHeight;
    scrollTo({ top: bottom, behavior: "smooth" });
  };

  return (
    <section ref={track} className="hero" aria-label="고치는 중인 원고">
      <div className="hero-paper">
        <h1 className="sr-only">
          {siteInfo.name} {siteInfo.koreanName}. {siteInfo.description}
        </h1>
        <div className="hero-sheet">
          {proofs.map((proof, i) => (
            <div key={i} className={i ? "hero-phone" : "hero-wide"}>
              <ProofSheet
                ref={(handle) => {
                  sheets.current[i] = handle;
                }}
                proof={proof}
                cols={i ? 10 : 20}
                minRows={i ? 12 : 10}
                draw
              >
                <Link
                  href="/send"
                  className="hero-invite"
                  tabIndex={-1}
                  aria-hidden="true"
                  style={{ "--invite-row": Math.ceil(proof.cleanLength / (i ? 10 : 20)) + 1 } as React.CSSProperties}
                >
                  내 문단 쓰기
                </Link>
              </ProofSheet>
            </div>
          ))}
        </div>
        <nav className="hero-memos" aria-label="코치의 메모">
          <div className="hero-offer">
            <p>업무 글 한 문단을 함께 고칩니다</p>
            <span>첫 문단 무료 · {FIRST_MINUTES}분 · 최대 {SHEET_CELLS}자</span>
            <Link href="/send" className="fc-button">첫 문단 무료로 시작하기</Link>
          </div>
          {memos.map((memo) => (
            <Link key={memo.href} href={memo.href}>
              {memo.label}
              <svg viewBox="0 0 150 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 7C34 3 62 9 96 5S136 4 148 6" pathLength={1} />
              </svg>
            </Link>
          ))}
        </nav>
        <div className="hero-foot">
          <span className="imprint">{siteInfo.name}</span>
          <Button variant="plain" size="none" type="button" onClick={finish}>
            고친 글 보기
          </Button>
          {proofs.map((proof, i) => (
            <span
              key={i}
              ref={(node) => {
                counters.current[i] = node;
              }}
              className={i ? "hero-count hero-phone" : "hero-count hero-wide"}
              aria-hidden="true"
            >
              {proof.cells.length}자
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
