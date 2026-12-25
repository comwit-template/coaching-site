import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import { CoursesSkeleton } from "@/services/app/page/courses";
import Send from "@/services/app/page/send";

export const metadata: Metadata = { title: siteText.pages.send };

export default function Page() {
  return (
    <Suspense fallback={<CoursesSkeleton title={siteText.pages.send} />}>
      <Send />
    </Suspense>
  );
}
