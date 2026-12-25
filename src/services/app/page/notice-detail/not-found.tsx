"use client";

import Link from "next/link";
import { siteText, courseText } from "@/lib/ui-text";

/** 캐시 없이 받은 공지 조회 오류(없는·비공개 공지) — notices/[id]/error.tsx 가 그린다. */
export function NoticeNotFound() {
  return (
    <main className="fc-page">
      <p className="text-body-sm text-muted-foreground">
        {siteText.pages["notice-detail"]}
      </p>
      <p className="mt-8 text-body text-muted-foreground">{courseText.empty}</p>
      <p className="mt-8 text-body-sm">
        <Link href="/notices" className="fc-more">
          {siteText.pages["notices"]}
        </Link>
      </p>
    </main>
  );
}
