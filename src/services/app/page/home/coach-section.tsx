"use client";

import Link from "next/link";
import type { CourseSummary, InstructorView } from "@/lib/course";
import { promiseText } from "@/lib/site-info";
import { LectureList } from "@/services/app/_components/lecture-list";
import { Photo } from "@/services/app/_components/photo";

export function CoachSection({ coach, lectures }: { coach: InstructorView; lectures: CourseSummary[] }) {
  const [first] = coach.bio.split("\n\n");
  return (
    <>
      <section className="band fc-wrap coach-band">
        <Photo image={coach.image} alt={`${coach.title} ${coach.name}`} />
        <div>
          <h2 className="fc-title">{coach.name}</h2>
          <p className="coach-role">{coach.title}</p>
          <p className="coach-word">{first}</p>
          <p>{promiseText}</p>
          <Link href="/coach" className="fc-more">
            코치가 일하는 방법
          </Link>
        </div>
      </section>
      {lectures.length ? (
        <section className="band fc-wrap">
          <div className="band-head">
            <h2 className="fc-title">혼자 고쳐 보는 짧은 강의</h2>
          </div>
          <LectureList courses={lectures} />
        </section>
      ) : null}
    </>
  );
}
