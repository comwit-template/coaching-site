"use client";

import Link from "next/link";
import { Pager } from "@/lib/components/ui/pager";
import { siteText } from "@/lib/ui-text";
import { Photo } from "@/services/app/_components/photo";
import { useEnrollments } from "@/services/app/state/enrollments";

// 읽는 상태: useEnrollments list(.suspend({ page })). 로그인 필요 — 세션이 없으면 API 가 거부하고 .suspend() 가 던져
// (app)/account/error.tsx 가 로그인 안내를 그린다.
export function MyCourseList() {
  const enrollments = useEnrollments((state) => ({
    list: state.list.suspend({ page: state.page }),
    actions: state.actions,
  }));
  const { list } = enrollments;
  return (
    <section className="my-courses">
      {list.isError ? (
        <p role="alert" className="text-body text-destructive">
          {list.error}
        </p>
      ) : list.data.items.length === 0 ? (
        <p>
          아직 신청한 과정이 없어요.{" "}
          <Link href="/courses" className="fc-more">
            과정 고르기
          </Link>
        </p>
      ) : (
        <ul aria-busy={list.isFetching}>
          {list.data.items.map((enrollment) => (
            <li key={enrollment.id}>
              <Photo image={enrollment.thumbnail} />
              <div>
                <h3>{enrollment.courseTitle}</h3>
                <p>
                  {enrollment.lessonCount
                    ? `레슨 ${enrollment.lessonCount}개 가운데 ${enrollment.completedLessons}개 마침`
                    : `${enrollment.startedLabel}에 신청`}
                  {enrollment.expiresLabel ? ` · ${enrollment.expiresLabel}까지` : ""}
                </p>
                <p>
                  {enrollment.status === "active" ? (
                    <Link href={enrollment.lessonCount ? `/learn/${enrollment.courseId}` : "/send"} className="fc-more">
                      {enrollment.lessonCount ? (enrollment.completedLessons > 0 ? "이어서 보기" : "강의 열기") : "한 문단 보내기"}
                    </Link>
                  ) : (
                    enrollment.statusLabel
                  )}
                  {enrollment.certificateId ? (
                    <Link href={`/account/certificates/${enrollment.certificateId}`} className="fc-more">
                      {siteText.pages["certificate"]}
                    </Link>
                  ) : null}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager page={list.data.page} totalPages={list.data.totalPages} onChange={(page) => enrollments.actions.setPage(page)} />
    </section>
  );
}
