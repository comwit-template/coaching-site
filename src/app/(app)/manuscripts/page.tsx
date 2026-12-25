import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import Manuscripts, { ManuscriptsSkeleton } from "@/services/app/page/manuscripts";

export const metadata: Metadata = { title: siteText.pages.manuscripts, robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Suspense fallback={<ManuscriptsSkeleton />}>
      <Manuscripts />
    </Suspense>
  );
}
