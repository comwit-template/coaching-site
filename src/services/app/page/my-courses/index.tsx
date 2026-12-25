"use client";

import type { ReactNode } from "react";
import { SheetLine } from "@/lib/components/sheet-line";
import { siteText } from "@/lib/ui-text";

export { MyCourseList } from "./my-course-list";
export { MyCoursesSkeleton } from "./skeleton";

// 신청한 코칭 과정과 짧은 강의. 제목만 정적 셸에 두고 목록은 라우트가 children 으로 넘기는 Suspense 경계 안에 있다.
export default function MyCourses({ children }: { children: ReactNode }) {
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages["my-courses"]} />
      {children}
    </main>
  );
}
