"use client";

import { SheetLine } from "@/lib/components/sheet-line";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { siteText } from "@/lib/ui-text";

/** 과정 화면의 fallback. 순수 UI(page.ai.md). */
export function CoursesSkeleton({ title = siteText.pages.courses }: { title?: string }) {
  return (
    <main className="fc-wrap fc-page" aria-busy="true">
      <SheetLine text={title} />
      <div className="mt-10 space-y-4">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </main>
  );
}
