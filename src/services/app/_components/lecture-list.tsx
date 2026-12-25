"use client";

import Link from "next/link";
import type { CourseSummary } from "@/lib/course";
import { Photo } from "./photo";

export function LectureList({ courses }: { courses: CourseSummary[] }) {
  return (
    <ul className="lectures">
      {courses.map((course) => (
        <li key={course.id}>
          <Link href={`/courses/${course.id}`}>
            <Photo image={course.thumbnail} />
            <h3>{course.title}</h3>
            <p>{course.summary}</p>
            <p className="lectures-meta">
              <span>
                레슨 {course.lessonCount}개, {course.totalDurationLabel}
              </span>
              <b>{course.priceLabel}</b>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
