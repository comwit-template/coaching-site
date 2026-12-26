"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { promiseText, siteInfo } from "@/lib/site-info";
import { sitePhotos } from "@/lib/site-photos";
import { useCatalog } from "@/services/app/state/catalog";
import { Photo } from "@/services/app/_components/photo";

// 읽는 상태: useCatalog teachers(.suspend). 코치가 여럿이면 차례로 나온다. 일하는 사진은 `src/lib/site-photos.ts`.
export default function Coach() {
  const coaches = useCatalog((state) => state.teachers.suspend()).data;
  return (
    <main className="fc-wrap fc-page">
      {coaches.map((coach) => (
        <section key={coach.id} className="coach">
          <SheetLine text={coach.name} />
          <Photo image={coach.image} alt={`${coach.title} ${coach.name}`} eager />
          <div>
            <p className="coach-role">{coach.title}</p>
            {coach.bio.split("\n\n").map((text) => (
              <p key={text}>{text}</p>
            ))}
          </div>
        </section>
      ))}
      <section className="coach-ways">
        <Photo image={sitePhotos.coachReading} />
        <dl>
          <div>
            <dt>코칭 전</dt>
            <dd>원고를 읽고 요청이나 결론이 어디에 있는지, 어떤 표현이 겹치는지 살핍니다.</dd>
          </div>
          <div>
            <dt>화상 코칭</dt>
            <dd>{siteInfo.meeting} 원고를 함께 보며 독자에게 먼저 전할 내용을 정합니다.</dd>
          </div>
          <div>
            <dt>코칭 후</dt>
            <dd>‘내 원고’에서 교정 부호를 누르면 문장을 지우거나 옮긴 이유를 볼 수 있습니다.</dd>
          </div>
        </dl>
        <Photo image={sitePhotos.coachTalk} />
      </section>
      <p className="page-next">
        <Link href="/send" className="fc-button">
          한 문단 보내기
        </Link>
        <span>{promiseText}</span>
      </p>
    </main>
  );
}

export function CoachSkeleton() {
  return (
    <main className="fc-wrap fc-page" aria-busy="true">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="mt-10 aspect-[4/5] w-full max-w-md" />
    </main>
  );
}
