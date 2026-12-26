"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { formatWon, SESSION_REFUND_SHORT, usedWon } from "@/lib/course";
import { FIRST_MINUTES, LEAD_HOURS, keepText, timesLabel } from "@/lib/manuscript/desk";
import { promiseText, siteInfo } from "@/lib/site-info";
import { siteText } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { ProgramList } from "@/services/app/_components/program-list";
export { CoursesSkeleton } from "./skeleton";

// 읽는 상태: useCatalog list(.suspend, 코칭만). 환불 표는 과정의 값과 횟수로 계산한다.
const COACHING = {
  filter: { search: "", category: "", level: "", kind: "coaching", sort: "latest" },
  pageable: { page: 1, limit: 20 },
} as const;

export default function Courses() {
  const { list } = useCatalog((state) => ({ list: state.list.suspend(COACHING) }));
  const courses = list.data.items;
  const most = Math.max(0, ...courses.map((course) => course.sessions));
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages.courses} />
      <p className="page-lead">첫 문단은 {FIRST_MINUTES}분간 무료로 함께 고칩니다.{" "}
        <Link href="/send" className="fc-more">원고 작성하기</Link>
      </p>
      <ProgramList courses={courses} />
      <section className="split">
        <h2 className="fc-heading">코칭 순서</h2>
        <ol className="ways">
          <li>
            <h3>한 문단을 보냅니다</h3>
            <p>최대 200자까지 적고 고민과 코칭 시간을 선택합니다.</p>
          </li>
          <li>
            <h3>코치가 먼저 읽습니다</h3>
            <p>코치가 미리 읽을 수 있도록 시작 {LEAD_HOURS}시간 전까지 예약을 받습니다.</p>
          </li>
          <li>
            <h3>만나서 함께 고칩니다</h3>
            <p>{siteInfo.meeting}</p>
          </li>
          <li>
            <h3>내 원고에서 확인합니다</h3>
            <p>교정 부호와 수정 이유를 함께 볼 수 있습니다. {keepText}</p>
          </li>
        </ol>
      </section>
      <section className="split">
        <h2 className="fc-heading">신청하기 전에</h2>
        <dl className="terms">
          <div>
            <dt>코칭 1회</dt>
            <dd>원고 한 문단을 보낼 때마다 1회씩 차감합니다. 첫 문단 무료 코칭과 시작 전에 취소한 예약은 제외합니다.</dd>
          </div>
          <div>
            <dt>코칭 이용 기간</dt>
            <dd>{siteInfo.period}</dd>
          </div>
          <div>
            <dt>하지 않는 일</dt>
            <dd>{promiseText}</dd>
          </div>
        </dl>
      </section>
      {courses.length ? (
        <section className="split">
          <h2 className="fc-heading">환불 기준</h2>
          <div>
            <p className="mb-6 text-body text-soft-foreground">{SESSION_REFUND_SHORT}</p>
            <div className="refund">
              <table>
                <thead>
                  <tr>
                    <th scope="col">이용 횟수</th>
                    {courses.map((course) => (
                      <th key={course.id} scope="col">
                        {course.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: most + 1 }, (_, used) => (
                    <tr key={used}>
                      <th scope="row">{used ? timesLabel(used) : "이용 전"}</th>
                      {courses.map((course) => (
                        <td key={course.id}>
                          {used > course.sessions ? "" : used === course.sessions ? "없음" : formatWon(course.salePrice - usedWon(course.salePrice, course.sessions, used))}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
