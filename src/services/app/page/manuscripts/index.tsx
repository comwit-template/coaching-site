"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { timesLabel } from "@/lib/manuscript/desk";
import { readProof } from "@/lib/manuscript/proof";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";

// 읽는 상태: useManuscripts list(.suspend)·allowance(.suspend). 로그인하지 않았으면 라우트의 error.tsx 가 안내한다.
export default function Manuscripts() {
  const desk = useManuscripts((state) => ({ list: state.list.suspend(), allowance: state.allowance.suspend() }));
  const allowance = desk.allowance.data;
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages.manuscripts} />
      <div className="mine-head">
        <p>
          {allowance.source === "first"
            ? "첫 한 문단은 돈을 받지 않아요."
            : allowance.source === "course"
              ? `${allowance.courseTitle}, ${timesLabel(allowance.left)} 남았어요.`
              : "보낼 수 있는 횟수를 모두 썼어요."}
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
                      ? `${item.returnedLabel}에 돌아옴, 고친 곳 ${proof.marks.length}군데`
                      : `${item.startsLabel}에 만나요`}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mine-empty">아직 보낸 원고가 없어요.</p>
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
