"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { sampleCourse } from "@/lib/course-mode";
import { FIRST_MINUTES, practiceNotice } from "@/lib/manuscript/desk";
import { readProof } from "@/lib/manuscript/proof";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";

// 읽는 상태: useManuscripts list·allowance. 로그인하지 않았으면 라우트의 error.tsx 가 안내한다.
export default function Manuscripts() {
  const desk = useManuscripts((state) => ({
    list: sampleCourse ? state.list.load() : state.list.suspend(),
    allowance: sampleCourse ? state.allowance.load() : state.allowance.suspend(),
  }));
  if (desk.list.isError || desk.allowance.isError) throw new Error(desk.list.error ?? desk.allowance.error ?? "원고를 불러올 수 없습니다.");
  if (desk.list.isLoading || desk.allowance.isLoading) return <ManuscriptsSkeleton />;
  const allowance = desk.allowance.data;
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages.manuscripts} />
      {sampleCourse && <p className="send-info">{practiceNotice}</p>}
      <div className="mine-head">
        <p>
          {allowance.source === "first"
            ? `첫 문단 무료 · ${FIRST_MINUTES}분`
            : allowance.source === "course"
              ? `${allowance.courseTitle} · ${allowance.left}회 남음`
              : "남은 코칭 횟수가 없습니다."}
        </p>
        <Link href={allowance.source === "none" ? "/courses" : "/send"} className="fc-button">
          {allowance.source === "none" ? "과정 고르기" : "한 문단 보내기"}
        </Link>
      </div>
      {desk.list.data.length ? (
        <ul className="mine">
          {desk.list.data.map((item) => {
            const proof = readProof(item.body, item.marks);
            return (
              <li key={item.id} data-status={item.status}>
                <Link href={`/manuscripts/${item.id}`}>
                  <p className="mine-status">{item.statusLabel}</p>
                  <p className="mine-body">{item.status === "returned" ? proof.clean : proof.original}</p>
                  <p className="mine-meta">
                    {item.status === "returned"
                      ? `${sampleCourse ? "" : `${item.returnedLabel} · `}수정 ${proof.marks.length}곳`
                      : `${item.startsLabel} · ${item.minutes}분`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mine-empty">아직 원고가 없습니다.</p>
      )}
      <p className="band-more">
        <Link href="/account/courses" className="fc-more">
          신청한 과정과 강의
        </Link>
      </p>
    </main>
  );
}

export function ManuscriptsSkeleton() {
  return (
    <main className="fc-wrap fc-page" aria-busy="true">
      <SheetLine text={siteText.pages.manuscripts} />
      <div className="mt-10 space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </main>
  );
}
