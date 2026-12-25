"use client";

import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import type { CourseView } from "@/services/app/state/catalog";
import { LessonPlayer } from "@/services/app/page/learn/lesson-player";

/** 레슨 목록. 공개 상세에선 미리보기 레슨만 video 가 채워져 있다(수강 중이면 전부). */
export function LessonsSection({ course }: { course: CourseView }) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  if (!course.lessonCount) return null;
  return (
    <section className="split">
      <h2 className="fc-heading">레슨</h2>
      <div className="lessons">
        {course.sections.map((section) => (
          <div key={section.id}>
            <h3>{section.title}</h3>
            <ol>
              {section.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <span>{lesson.title}</span>
                  {lesson.isPreview && lesson.video ? (
                    <Button variant="plain" size="none" type="button" className="fc-more" onClick={() => setPreviewId(previewId === lesson.id ? null : lesson.id)}>
                      {previewId === lesson.id ? "닫기" : "미리 보기"}
                    </Button>
                  ) : null}
                  <time>{lesson.durationLabel}</time>
                  {previewId === lesson.id && lesson.video ? <LessonPlayer key={lesson.id} video={lesson.video} /> : null}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
