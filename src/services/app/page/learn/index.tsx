"use client";

import { Button } from "@/lib/components/ui/button";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEnrollments } from "@/services/app/state/enrollments";
import { sampleCourse } from "@/lib/course-mode";
import { siteText } from "@/lib/ui-text";
import { cn } from "@/lib/utils/cn";
import { Photo } from "@/services/app/_components/photo";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { LessonPlayer } from "./lesson-player";
import { LessonList } from "./lesson-list";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { sectionMarkdown } from "@/lib/markdown-content";
import { QnaPanel } from "./qna-panel";
import { ReviewForm } from "./review-form";
import { LearnSkeleton } from "./skeleton";

export { LearnSkeleton } from "./skeleton";

// 강의실. 파생 프로젝트는 구성을 바꿔도 저장 흐름은 유지한다(page.ai.md).
// 읽는 상태: useEnrollments player(.load(courseId)), error. 액션: saveProgress.
// 현재 레슨 = URL lessonId ?? 이어보기(lastLessonId) ?? 첫 레슨. URL 에 레슨이 없으면 router.replace 로 맞춘다.
// 진도 저장: 재생 중 10초마다 + 일시정지·종료(completed)·레슨 전환·탭 숨김(visibilitychange). 결과로 목록 체크·진도율·수료증 링크가 바로 바뀐다.
const SAVE_INTERVAL_MS = 10_000;
const RATES = ["0.75", "1", "1.25", "1.5", "2"] as const;

export default function Learn({
  courseId,
  lessonId,
}: {
  courseId: string;
  lessonId?: string;
}) {
  const router = useRouter();
  const [rate, setRate] = useState("1");
  const enrollments = useEnrollments((state) => ({
    player: state.player.load(courseId),
    error: state.error,
    actions: state.actions,
  }));
  const player = enrollments.player.data;
  const lessons = player ? player.sections.flatMap((section) => section.lessons) : [];
  const requestedId =
    lessonId && lessons.some((lesson) => lesson.id === lessonId) ? lessonId : null;
  const resumeId =
    player?.lastLessonId && lessons.some((lesson) => lesson.id === player.lastLessonId)
      ? player.lastLessonId
      : (lessons[0]?.id ?? null);
  const currentId = requestedId ?? resumeId;
  const index = lessons.findIndex((lesson) => lesson.id === currentId);
  const lesson = index >= 0 ? lessons[index] : null;
  const previous = index > 0 ? lessons[index - 1] : null;
  const next = index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null;
  const entry = player?.progress.find((p) => p.lessonId === currentId) ?? null;
  // 완료한 레슨은 처음부터, 아니면 이어서.
  const startAt = entry && !entry.completed ? entry.positionSeconds : 0;

  // URL 에 레슨이 없거나(이어보기) 사라진 레슨이면 실제 레슨 주소로 바꾼다.
  useEffect(() => {
    if (!player || !currentId || currentId === lessonId) return;
    router.replace(`/learn/${courseId}/${currentId}`);
  }, [player, currentId, lessonId, courseId, router]);

  // 저장 스로틀 상태는 ref 로 둔다 — visibilitychange·레슨 전환 cleanup 이 오래된 클로저를 보지 않도록.
  const positionRef = useRef(0);
  const dirtyRef = useRef(false);
  const lastSavedRef = useRef(0);
  const lessonRef = useRef<string | null>(null);
  const actionsRef = useRef(enrollments.actions);
  useEffect(() => {
    actionsRef.current = enrollments.actions;
  }, [enrollments.actions]);
  const save = useCallback((completed = false) => {
    const id = lessonRef.current;
    if (!id) return;
    if (!dirtyRef.current && !completed) return;
    dirtyRef.current = false;
    lastSavedRef.current = Date.now();
    void actionsRef.current.saveProgress({
      lessonId: id,
      positionSeconds: positionRef.current,
      completed,
    });
  }, []);

  const reset = useCallback((id: string | null) => {
    lessonRef.current = id;
    positionRef.current = 0;
    dirtyRef.current = false;
    lastSavedRef.current = Date.now();
  }, []);
  // 레슨이 바뀌면 이전 레슨 위치를 저장하고 ref 를 초기화한다.
  const lessonKey = lesson?.id ?? null;
  useEffect(() => {
    reset(lessonKey);
    return () => save();
  }, [lessonKey, reset, save]);

  // 탭을 숨기거나 떠날 때(beforeunload 대신 visibilitychange) 저장.
  useEffect(() => {
    const handler = () => {
      if (document.visibilityState === "hidden") save();
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [save]);

  const onProgress = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    if (Date.now() - lastSavedRef.current >= SAVE_INTERVAL_MS) save();
  };
  const onPause = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    save();
  };
  const onEnded = (position: number) => {
    positionRef.current = Math.max(positionRef.current, position);
    dirtyRef.current = true;
    save(true);
  };

  if (enrollments.player.isError)
    return (
      <main className="fc-page">
        <h1 className="fc-page-title">신청한 강의만 열 수 있어요</h1>
        <p className="mt-4 text-body text-soft-foreground">{enrollments.player.error}</p>
        <p className="mt-6 flex flex-wrap gap-6">
          <Link href={`/courses/${courseId}`} className="fc-more">
            강의 소개로 가기
          </Link>
          {sampleCourse ? null : (
            <Link href="/login" className="fc-more">
              {siteText.pages["login"]}
            </Link>
          )}
        </p>
      </main>
    );
  // 코칭 과정에는 레슨이 없다. 결제 결과나 주문 내역에서 들어오면 원고 보내기로 이어 준다.
  if (player && player.course.sessions > 0)
    return (
      <main className="fc-wrap fc-page">
        <h1 className="fc-title">{player.course.title}</h1>
        <p className="page-lead">코치에게 보낼 문단을 적고 만날 시간을 잡아 주세요.</p>
        <Link href="/send" className="fc-button">
          한 문단 보내기
        </Link>
      </main>
    );
  if (enrollments.player.isLoading || !player) return <LearnSkeleton />;

  const { course } = player;
  return (
    <main className="learn">
      <div className="fc-wrap learn-head">
        <div>
          <h1>
            <Link href={`/courses/${course.id}`}>{course.title}</Link>
          </h1>
        </div>
        <p className="learn-progress" role="status">
          <span style={{ width: `${player.progressPercent}%` }} />
          <b>
            레슨 {player.lessonCount}개 가운데 {player.completedLessons}개 마침
          </b>
          {player.certificateId ? (
            <Link href={`/account/certificates/${player.certificateId}`} className="fc-more">
              {siteText.pages["certificate"]}
            </Link>
          ) : null}
        </p>
      </div>
      {enrollments.error ? (
        <p role="alert" className="fc-wrap text-body-sm text-destructive">
          {enrollments.error}
        </p>
      ) : null}

      <div className="fc-wrap learn-grid">
        <section className="learn-main">
          {lesson ? (
            <>
              {lesson.video ? (
                <LessonPlayer
                  key={lesson.id}
                  video={lesson.video}
                  startAt={startAt}
                  playbackRate={Number(rate)}
                  onProgress={onProgress}
                  onPause={onPause}
                  onEnded={onEnded}
                />
              ) : (
                <div className="learn-cover">
                  <Photo image={course.thumbnail} eager />
                  
                </div>
              )}
              <div className="learn-title">
                <h2>{lesson.title}</h2>
                <div>
                  {lesson.video ? (
                    <Select value={rate} onValueChange={setRate}>
                      <SelectTrigger size="sm" aria-label="영상 빠르기">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RATES.map((value) => (
                          <SelectItem key={value} value={value}>
                            {value}배
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : null}
                  {previous ? <Link href={`/learn/${courseId}/${previous.id}`}>이전</Link> : null}
                  {next ? <Link href={`/learn/${courseId}/${next.id}`}>다음 레슨</Link> : null}
                </div>
              </div>
              {lesson.content ? (
                <MarkdownViewer value={lesson.content} className={cn("work-copy", sectionMarkdown)} />
              ) : null}
              {!lesson.video ? (
                <Button variant="plain" size="none" type="button" className="fc-button" disabled={entry?.completed} onClick={() => onEnded(0)}>
                  {entry?.completed ? "마친 레슨" : "이 레슨 마치기"}
                </Button>
              ) : null}
            </>
          ) : (
            <p className="text-body text-muted-foreground">아직 레슨이 없어요.</p>
          )}
        </section>
        <aside>
          <LessonList courseId={courseId} sections={player.sections} progress={player.progress} currentId={currentId} />
        </aside>
      </div>

      <div className="fc-wrap learn-talk">
        <QnaPanel courseId={courseId} lessonId={lesson?.id ?? null} />
        <ReviewForm courseId={courseId} />
      </div>
    </main>
  );
}
