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
            <dt>먼저 읽습니다</dt>
            <dd>만나기 전에 원고를 세 번 읽어요. 한 번은 그냥, 한 번은 소리 내어, 한 번은 펜을 들고 읽습니다.</dd>
          </div>
          <div>
            <dt>만나서 묻습니다</dt>
            <dd>무슨 말을 하고 싶었는지 먼저 듣고 나서 펜을 댑니다. {siteInfo.meeting}</dd>
          </div>
          <div>
            <dt>이유를 적습니다</dt>
            <dd>지운 곳, 옮긴 곳마다 이유를 붙여 내 원고로 돌려드려요. 마음에 들지 않으면 원래 문장을 그대로 두셔도 됩니다.</dd>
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
