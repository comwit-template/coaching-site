"use client";

import { sampleCourse } from "@/lib/course-mode";
import { practiceNotice } from "@/lib/manuscript/desk";
import Link from "next/link";
import { useParams } from "next/navigation";
import { keepPreviousKey } from "@/lib/state";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";
import { ProofReader } from "@/services/app/_components/proof-reader";

// 읽는 상태: useManuscripts detail(id)·isSaving. 액션: cancel(만나기 전), erase(돌아온 뒤).
export default function Manuscript() {
  const { id } = useParams<{ id?: string }>();
  const desk = useManuscripts((state) => ({
    detail: sampleCourse && id ? state.detail.load(id) : state.detail.suspend(id ?? keepPreviousKey),
    isSaving: state.isSaving,
    actions: state.actions,
  }));
  if (desk.detail.isError) throw new Error(desk.detail.error ?? "원고를 불러올 수 없습니다.");
  if (desk.detail.isLoading) return <ManuscriptSkeleton />;
  const item = desk.detail.data;
  if (!item)
    return (
      <main className="fc-wrap fc-page">
        <h1 className="fc-title">원고를 찾을 수 없습니다</h1>
        <p className="page-lead">원고를 삭제했거나 보관 기간이 지났을 수 있습니다.</p>
        <Link href="/manuscripts" className="fc-more">
          내 원고로 가기
        </Link>
      </main>
    );
  const returned = item.status === "returned";
  return (
    <main className="fc-wrap fc-page manuscript">
      <p className="manuscript-back">
        <Link href="/manuscripts" className="fc-more">
          {siteText.pages.manuscripts}
        </Link>
      </p>
      <h1 className="fc-title">
        {item.statusLabel}
      </h1>
      {!returned && (
        <p className="page-lead">
          {item.startsLabel} · {item.minutes}분 · {item.courseTitle ?? "첫 문단 무료"}
        </p>
      )}
      {sampleCourse && !returned ? <p className="send-info">{practiceNotice}</p> : null}
      {!sampleCourse && item.status === "sent" ? (
        <p className="send-info">코칭 후 이곳에서 고친 원고와 수정 이유를 확인할 수 있습니다.</p>
      ) : null}
      <ProofReader body={item.body} marks={item.marks}>
        {item.letter ? <blockquote className="letter">{item.letter}</blockquote> : null}
        <dl className="manuscript-facts">
          <div>
            <dt>고민</dt>
            <dd>{item.concernLabel}</dd>
          </div>
          {item.question ? (
            <div>
              <dt>덧붙인 말</dt>
              <dd>{item.question}</dd>
            </div>
          ) : null}
          {!sampleCourse && (
            <>
              <div>
                <dt>{returned ? "코칭 일시" : "제출일"}</dt>
                <dd>{returned ? item.startsLabel : item.sentLabel}</dd>
              </div>
              <div>
                <dt>삭제 예정일</dt>
                <dd>{item.deleteLabel}</dd>
              </div>
            </>
          )}
        </dl>
      </ProofReader>
      <p className="manuscript-actions">
        {returned ? (
          <Link href="/send" className="fc-button">
            다음 문단 보내기
          </Link>
        ) : null}
        {item.canCancel ? (
          <Button variant="plain" size="none" type="button" className="fc-more" disabled={desk.isSaving} onClick={() => void desk.actions.cancel(item.id)}>
            예약 취소하기
          </Button>
        ) : (
          <Button variant="plain" size="none" type="button" className="fc-more" disabled={desk.isSaving} onClick={() => void desk.actions.erase(item.id)}>
            원고 삭제하기
          </Button>
        )}
      </p>
    </main>
  );
}

export function ManuscriptSkeleton() {
  return (
    <main className="fc-wrap fc-page" aria-busy="true">
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="mt-10 h-96 w-full" />
    </main>
  );
}
