import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import { CoursesSkeleton } from "@/services/app/page/courses";
import Lectures from "@/services/app/page/lectures";

export const metadata: Metadata = { title: siteText.pages.lectures };

export default function Page() {
  return (
    <Suspense fallback={<CoursesSkeleton title={siteText.pages.lectures} />}>
      <Lectures />
    </Suspense>
  );
}
