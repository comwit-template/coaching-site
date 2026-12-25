"use client";

import { Skeleton } from "@/lib/components/ui/skeleton";

/** 내 과정 목록의 fallback. 순수 UI(page.ai.md). */
export function MyCoursesSkeleton() {
  return (
    <ul aria-busy="true" className="mt-10 space-y-6">
      {Array.from({ length: 3 }, (_, index) => (
        <li key={index}>
          <Skeleton className="h-52 w-full" />
        </li>
      ))}
    </ul>
  );
}
