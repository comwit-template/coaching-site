import { sampleCourse } from "@/lib/course-mode";
import Link from "next/link";
import { siteInfo } from "@/lib/site-info";
import { siteText } from "@/lib/ui-text";

/** 운영자 정보. 내용은 `src/lib/site-info.ts` 에서 고친다. */
export function SiteFooter() {
  const text = siteText.pages;
  return (
    <footer className="fc-footer">
      <div className="fc-wrap">
        <p className="imprint">{siteInfo.name}</p>
        <nav aria-label="아래 메뉴">
          <Link href="/samples">{text.samples}</Link>
          <Link href="/courses">{text.courses}</Link>
          <Link href="/lectures">{text.lectures}</Link>
          <Link href="/coach">{text.coach}</Link>
          <Link href="/notices">{text.notices}</Link>
          <Link href="/account/orders">{text.orders}</Link>
        </nav>
        {!sampleCourse && <p className="fc-footer-info">
          {[siteInfo.address, siteInfo.hours, siteInfo.phone, siteInfo.email].filter(Boolean).join(" · ")}
          <br />
          {[
            siteInfo.company,
            `대표 ${siteInfo.owner}`,
            `사업자등록번호 ${siteInfo.businessNumber}`,
            `통신판매업 ${siteInfo.mailOrderNumber}`,
            siteInfo.registration,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>}
      </div>
    </footer>
  );
}
