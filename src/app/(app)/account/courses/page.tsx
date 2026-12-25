import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import MyCourses, { MyCourseList, MyCoursesSkeleton } from "@/services/app/page/my-courses";

export const metadata: Metadata = { title: siteText.pages["my-courses"] };

// 셸(제목)은 정적이라 App Shell 에 들어가 바로 뜬다. 목록은 자기 Suspense 안에서 `.suspend()` 한다.
export default function Page() {
  return (
    <MyCourses>
      <Suspense fallback={<MyCoursesSkeleton />}>
        <MyCourseList />
      </Suspense>
    </MyCourses>
  );
}
