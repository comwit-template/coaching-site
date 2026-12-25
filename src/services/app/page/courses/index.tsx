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
      <ProgramList courses={courses} />
      <section className="split">
        <h2 className="fc-heading">이렇게 만나요</h2>
        <ol className="ways">
          <li>
            <h3>한 문단을 보냅니다</h3>
            <p>200자 원고지 한 장이에요. 무엇이 걸리는지 고르고 코치의 빈 시간을 잡습니다.</p>
          </li>
          <li>
            <h3>코치가 먼저 읽습니다</h3>
            <p>읽을 시간이 있어야 해서 {LEAD_HOURS}시간 뒤부터 잡을 수 있어요.</p>
          </li>
          <li>
            <h3>만나서 함께 고칩니다</h3>
            <p>{siteInfo.meeting}</p>
          </li>
          <li>
            <h3>고친 원고가 돌아옵니다</h3>
            <p>지운 곳과 옮긴 곳에 이유를 적어 드려요. {keepText}</p>
          </li>
        </ol>
      </section>
      <section className="split">
        <h2 className="fc-heading">신청하기 전에</h2>
        <dl className="terms">
          <div>
            <dt>첫 한 문단</dt>
            <dd>
              돈을 받지 않고 {FIRST_MINUTES}분 만납니다.{" "}
              <Link href="/send" className="fc-more">
                한 문단 보내기
              </Link>
            </dd>
          </div>
          <div>
            <dt>횟수를 쓰는 기간</dt>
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
                    <th scope="col">쓴 횟수</th>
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
                      <th scope="row">{used ? timesLabel(used) : "쓰기 전"}</th>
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
