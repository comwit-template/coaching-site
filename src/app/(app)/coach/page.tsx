import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import Coach, { CoachSkeleton } from "@/services/app/page/coach";

export const metadata: Metadata = { title: siteText.pages.coach };

export default function Page() {
  return (
    <Suspense fallback={<CoachSkeleton />}>
      <Coach />
    </Suspense>
  );
}
