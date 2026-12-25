"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { keepPreviousKey } from "@/lib/state";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";
import { ProofReader } from "@/services/app/_components/proof-reader";

// 읽는 상태: useManuscripts detail(.suspend(id))·isSaving. 액션: cancel(만나기 전), erase(돌아온 뒤).
export default function Manuscript() {
  const { id } = useParams<{ id?: string }>();
  const desk = useManuscripts((state) => ({
    detail: state.detail.suspend(id ?? keepPreviousKey),
    isSaving: state.isSaving,
    actions: state.actions,
  }));
  const item = desk.detail.data;
  if (!item)
    return (
      <main className="fc-wrap fc-page">
        <h1 className="fc-title">원고를 찾을 수 없어요</h1>
        <p className="page-lead">지웠거나 보관 기한이 지난 원고입니다.</p>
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
        {returned ? "고친 원고가 돌아왔어요" : item.status === "canceled" ? "취소한 원고예요" : `${item.startsLabel}에 만나요`}
      </h1>
      {returned ? null : item.status === "sent" ? (
        <p className="page-lead">
          코치가 먼저 읽고 있어요. {item.minutes}분 동안 함께 고친 다음, 고친 자국과 이유를 여기로 돌려드립니다.
        </p>
      ) : null}
      <ProofReader body={item.body} marks={item.marks}>
        {item.letter ? <blockquote className="letter">{item.letter}</blockquote> : null}
        <dl className="manuscript-facts">
          <div>
            <dt>걸린 것</dt>
            <dd>{item.concernLabel}</dd>
          </div>
          {item.question ? (
            <div>
              <dt>덧붙인 말</dt>
              <dd>{item.question}</dd>
            </div>
          ) : null}
          <div>
            <dt>{returned ? "만난 날" : "보낸 날"}</dt>
            <dd>{returned ? item.startsLabel : item.sentLabel}</dd>
          </div>
          <div>
            <dt>지우는 날</dt>
            <dd>{item.deleteLabel}</dd>
          </div>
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
            보낸 원고 취소하기
          </Button>
        ) : (
          <Button variant="plain" size="none" type="button" className="fc-more" disabled={desk.isSaving} onClick={() => void desk.actions.erase(item.id)}>
            지금 지우기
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
