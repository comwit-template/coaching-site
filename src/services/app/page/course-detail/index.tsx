"use client";

import { keepPreviousKey } from "@/lib/state";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCatalog } from "@/services/app/state/catalog";
import { formatWon, LESSON_REFUND_SHORT, SESSION_REFUND_SHORT, usedWon } from "@/lib/course";
import { timesLabel } from "@/lib/manuscript/desk";
import { promiseText, siteInfo } from "@/lib/site-info";
import { SessionCells } from "@/services/app/_components/session-cells";
import { Photo } from "@/services/app/_components/photo";
import { Button } from "@/lib/components/ui/button";
import { useVisitorRefresh } from "@/services/app/_components/visitor-only";
import { CourseNotFound } from "./not-found";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { sectionMarkdown } from "@/lib/markdown-content";
import { cn } from "@/lib/utils/cn";
import { LessonsSection } from "./lessons-section";
import { ReviewsSection } from "./reviews-section";
import {
  CourseActionBones,
  CourseSectionBones,
  CurriculumBones,
} from "./skeleton";

export { CourseDetailSkeleton } from "./skeleton";
export { CourseNotFound } from "./not-found";

/**
 * 라우트 `courses/[id]` 의 본문. 라우트 파일은 정적 Server Component 로 두고(src/app/.ai.md → Data routes)
 * URL 의 id 는 서버 params 가 아니라 여기서 `useParams` 로 읽는다. 그래야 본문이 서버 왕복 없이 바로 그려진다.
 */
export function CourseDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <CourseDetail courseId={id} />;
}

// 강의 상세. 디자인은 섹션 파일로 나눠 바꾼다(page.ai.md).
// 읽는 상태: useCatalog detail(.suspend(courseId)) — 리소스 하나, `.suspend` 하나. 수강평은 reviews-section 이 별도 query 로 지연 로드한다.
//
// 진입 셋이 같은 `.suspend(id)` 한 줄을 탄다. 무엇을 그릴지는 모델의 `seed` 가 정한다(state.ai.md → Detail seed).
//   - 직접 진입·새로고침·공유·봇: suspend → 같은 요청에서 SSR(SEO), 결과가 클라 캐시로 스트리밍. 전체 필드(CourseView).
//   - 목록에서 소프트 내비: 목록 항목(CourseSummary)이 seed 라 기다리지 않고 제목·가격·요약을 바로 그린다(`isPartial: true`).
//     상세 전용 영역(소개·코치·커리큘럼·수강 여부)만 뼈대이고, 커밋 뒤 전체 응답이 오면 덮는다.
//   - 목록 데이터 없는 소프트 내비(학습 화면 → 강의 등): 라우트의 CourseDetailSkeleton 뒤 클라에서 받는다.
// `data === null` 은 없는·비공개 강의(API 가 null 을 돌려준다). 업그레이드 실패(`isError`)는 seed 내용을 지우지 않고 재시도만 보여 준다.
export default function CourseDetail({ courseId }: { courseId: string | undefined }) {
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    detail: state.detail.suspend(courseId ?? keepPreviousKey),
    actions: state.actions,
  }));
  useVisitorRefresh(
    () =>
      Promise.all([
        catalog.actions.refreshDetail(),
        catalog.actions.refreshReviews(),
      ]),
    courseId,
  );
  const course = catalog.detail.data;
  if (courseId == null && !course && !catalog.detail.isSuccess) return null;
  if (!course) return <CourseNotFound />;
  // 전체(CourseView)면 값, seed 만 있으면 null. 상세 전용 영역은 필드 유무가 아니라 이 값으로 분기한다.
  const full = catalog.detail.isPartial ? null : catalog.detail.data;
  const bones = !full && !catalog.detail.isError;

  const coaching = course.sessions > 0;
  const action = full ? (
    full.enrollment ? (
      <Link href={coaching ? "/send" : `/learn/${course.id}`} className="fc-button">
        {coaching ? "한 문단 보내기" : "이어서 보기"}
      </Link>
    ) : (
      <Link href={`/checkout/course/${course.id}`} className="fc-button">
        {course.isFree ? "무료로 보기" : "신청하기"}
      </Link>
    )
  ) : bones ? (
    <CourseActionBones />
  ) : (
    // 업그레이드 실패. 목록에서 온 내용은 그대로 두고 상세 전용 영역만 다시 받는다.
    <p className="flex items-center gap-2 text-body-sm">
      상세 정보를 불러오지 못했습니다.
      <Button variant="link" size="sm" onClick={() => catalog.actions.refreshDetail()}>
        다시 시도
      </Button>
    </p>
  );
  const price = (
    <p className="work-price">
      {course.originalPriceLabel ? <s>{course.originalPriceLabel}</s> : null}
      <strong>{course.priceLabel}</strong>
      {course.discountEndsLabel ? <span>{course.discountEndsLabel}까지</span> : null}
    </p>
  );

  return (
    <main className="fc-wrap fc-page work">
      <section className="work-head" data-coaching={coaching || undefined}>
        <div>
          <h1 className="fc-title">{course.title}</h1>
          {coaching ? <SessionCells count={course.sessions} /> : null}
          {course.summary ? <p className="work-summary">{course.summary}</p> : null}
          <p className="work-meta">
            {coaching
              ? `${timesLabel(course.sessions)} 만나고 한 번에 ${course.sessionMinutes}분 걸려요.`
              : [`레슨 ${course.lessonCount}개`, course.totalDurationLabel, course.reviewCount > 0 ? `★ ${course.ratingLabel} (${course.reviewCount})` : null].filter(Boolean).join(", ")}
          </p>
          <div className="work-buy">
            {price}
            {action}
          </div>
        </div>
        <Photo image={course.thumbnail} eager />
      </section>

      {full ? (
        <>
          {full.description ? <MarkdownViewer value={full.description} className={cn("work-copy", sectionMarkdown)} /> : null}
          {coaching ? null : <LessonsSection course={full} />}
          <section className="split">
            <h2 className="fc-heading">신청하기 전에</h2>
            <dl className="terms">
              {coaching ? (
                <>
                  <div>
                    <dt>횟수를 쓰는 기간</dt>
                    <dd>{siteInfo.period}</dd>
                  </div>
                  <div>
                    <dt>만나는 방법</dt>
                    <dd>{siteInfo.meeting}</dd>
                  </div>
                  <div>
                    <dt>환불</dt>
                    <dd>
                      {SESSION_REFUND_SHORT} 한 번 쓰고 그만두면{" "}
                      {formatWon(course.salePrice - usedWon(course.salePrice, course.sessions, 1))}을 돌려드려요.
                    </dd>
                  </div>
                  <div>
                    <dt>하지 않는 일</dt>
                    <dd>{promiseText}</dd>
                  </div>
                </>
              ) : (
                <>
                  {siteInfo.access ? (
                    <div>
                      <dt>볼 수 있는 기간</dt>
                      <dd>{siteInfo.access}</dd>
                    </div>
                  ) : null}
                  {course.isFree ? null : (
                    <div>
                      <dt>환불</dt>
                      <dd>{LESSON_REFUND_SHORT}</dd>
                    </div>
                  )}
                </>
              )}
            </dl>
          </section>
        </>
      ) : bones ? (
        <>
          <CourseSectionBones />
          <CurriculumBones />
        </>
      ) : null}
      {course.reviewCount > 0 ? <ReviewsSection courseId={course.id} /> : null}
      {full && !full.enrollment ? (
        <div className="work-bar">
          {price}
          {action}
        </div>
      ) : null}
    </main>
  );
}
