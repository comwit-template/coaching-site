"use client";

import Link from "next/link";
import type { CourseSummary } from "@/lib/course";
import { timesLabel } from "@/lib/manuscript/desk";
import { SessionCells } from "./session-cells";

/** 코칭 과정. 만나는 횟수만큼 칸이 있다. */
export function ProgramList({ courses }: { courses: CourseSummary[] }) {
  return (
    <ul className="programs">
      {courses.map((course) => (
        <li key={course.id}>
          <Link href={`/courses/${course.id}`}>
            <h3>{course.title}</h3>
            <SessionCells count={course.sessions} />
            <p className="programs-summary">{course.summary}</p>
            <p className="programs-time">
              {timesLabel(course.sessions)}, 한 번에 {course.sessionMinutes}분
            </p>
            <p className="programs-price">
              {course.originalPriceLabel ? <s>{course.originalPriceLabel}</s> : null}
              {course.priceLabel}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
