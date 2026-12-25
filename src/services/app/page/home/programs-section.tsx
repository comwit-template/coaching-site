"use client";

import Link from "next/link";
import type { CourseSummary } from "@/lib/course";
import { sessionRefundText } from "@/lib/site-info";
import { ProgramList } from "@/services/app/_components/program-list";

export function ProgramsSection({ courses }: { courses: CourseSummary[] }) {
  if (!courses.length) return null;
  return (
    <section className="band fc-wrap">
      <div className="band-head">
        <h2 className="fc-title">몇 번 만날까요</h2>
        <p>{sessionRefundText}</p>
      </div>
      <ProgramList courses={courses} />
      <p className="band-more">
        <Link href="/courses" className="fc-more">
          진행 순서와 환불 기준
        </Link>
      </p>
    </section>
  );
}
