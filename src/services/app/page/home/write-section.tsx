"use client";

import Link from "next/link";
import { sampleCourse } from "@/lib/course-mode";
import { FIRST_MINUTES, keepText, practiceNotice } from "@/lib/manuscript/desk";
import { useDraft } from "@/services/app/_components/use-draft";
import { WritingPad } from "@/services/app/_components/writing-pad";

export function WriteSection() {
  const [body, setBody] = useDraft();
  return (
    <section className="band write">
      <div className="fc-wrap">
        <div className="band-head">
          <h2 className="fc-title">함께 고칠 한 문단</h2>
          <p>첫 문단은 {FIRST_MINUTES}분간 무료로 함께 고칩니다.</p>
        </div>
        <WritingPad value={body} onChange={setBody} placeholder="보내려다 지운 문장부터 적어도 됩니다." describedBy="home-count" />
        <p className="write-next">
          <Link href="/send" className="fc-button">
            {body.trim() ? "고민과 시간 선택하기" : "원고 작성하기"}
          </Link>
          <span>{sampleCourse ? practiceNotice : keepText}</span>
        </p>
      </div>
    </section>
  );
}
