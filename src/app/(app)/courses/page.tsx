import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import Courses, { CoursesSkeleton } from "@/services/app/page/courses";

export const metadata: Metadata = { title: siteText.pages.courses };

export default function Page() {
  return (
    <Suspense fallback={<CoursesSkeleton />}>
      <Courses />
    </Suspense>
  );
}
