"use client";

import Link from "next/link";
import { CheckIcon } from "lucide-react";
import type { SectionView, LessonProgressView } from "@/services/app/state/enrollments";

/**
 * 강의의 레슨 목록. 상태를 읽지 않는 순수 섹션. 마친 표시, 길이, 지금 레슨을 보여 준다.
 * 레슨 전환은 Link(`/learn/[courseId]/[lessonId]`)로 하고 저장은 부모(index)가 레슨 바뀔 때 처리한다.
 */
export function LessonList({
  courseId,
  sections,
  progress,
  currentId,
}: {
  courseId: string;
  sections: SectionView[];
  progress: LessonProgressView[];
  currentId: string | null;
}) {
  const completed = new Set(progress.filter((entry) => entry.completed).map((entry) => entry.lessonId));
  return (
    <nav aria-label="레슨 목록" className="learn-list">
      {sections.map((section) => (
        <div key={section.id}>
          <h3>{section.title}</h3>
          <ol>
            {section.lessons.map((lesson) => (
              <li key={lesson.id}>
                <Link href={`/learn/${courseId}/${lesson.id}`} aria-current={lesson.id === currentId ? "page" : undefined}>
                  <span>
                    {lesson.title}
                    {completed.has(lesson.id) ? <CheckIcon role="img" aria-label="마침" /> : null}
                  </span>
                  <time>{lesson.durationLabel}</time>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </nav>
  );
}
