"use client";

import Link from "next/link";
import { keepText } from "@/lib/manuscript/desk";
import { useDraft } from "@/services/app/_components/use-draft";
import { WritingPad } from "@/services/app/_components/writing-pad";

export function WriteSection() {
  const [body, setBody] = useDraft();
  return (
    <section className="band write">
      <div className="fc-wrap">
        <div className="band-head">
          <h2 className="fc-title">지금 걸리는 문단을 적어 보세요</h2>
          <p>첫 한 문단은 돈을 받지 않아요.</p>
        </div>
        <WritingPad value={body} onChange={setBody} placeholder="보내려다 지운 문장부터 적어도 됩니다." describedBy="home-count" />
        <p className="write-next">
          <Link href="/send" className="fc-button">
            {body.trim() ? "이 문단 보내기" : "한 문단 보내기"}
          </Link>
          <span>{keepText}</span>
        </p>
      </div>
    </section>
  );
}
