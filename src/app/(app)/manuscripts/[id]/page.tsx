import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import Manuscript, { ManuscriptSkeleton } from "@/services/app/page/manuscript";

export const metadata: Metadata = { title: siteText.pages.manuscript, robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<ManuscriptSkeleton />}>
      <Manuscript />
    </Suspense>
  );
}
