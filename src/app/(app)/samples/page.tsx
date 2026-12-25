import { Suspense } from "react";
import type { Metadata } from "next";
import { siteText } from "@/lib/ui-text";
import Samples, { SamplesSkeleton } from "@/services/app/page/samples";

export const metadata: Metadata = { title: siteText.pages.samples };

export default function Page() {
  return (
    <Suspense fallback={<SamplesSkeleton />}>
      <Samples />
    </Suspense>
  );
}
