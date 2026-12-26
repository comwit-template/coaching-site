"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { LESSON_REFUND_SHORT } from "@/lib/course";
import { siteInfo } from "@/lib/site-info";
import { siteText } from "@/lib/ui-text";
import { useCatalog } from "@/services/app/state/catalog";
import { LectureList } from "@/services/app/_components/lecture-list";

// 읽는 상태: useCatalog list(.suspend, 짧은 강의만)·products(.suspend, 묶음).
const LECTURES = {
  filter: { search: "", category: "", level: "", kind: "lecture", sort: "latest" },
  pageable: { page: 1, limit: 40 },
} as const;
const BUNDLES = {
  filter: { search: "", category: "", kind: "", sort: "latest" },
  pageable: { page: 1, limit: 20 },
} as const;

export default function Lectures() {
  const catalog = useCatalog((state) => ({
    list: state.list.suspend(LECTURES),
    products: state.products.suspend(BUNDLES),
  }));
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages.lectures} />
      <p className="page-lead">메일 제목부터 긴 문장을 나누는 법까지, 업무 글로 연습합니다.</p>
      <LectureList courses={catalog.list.data.items} />
      {catalog.products.data.items.map((product) => (
        <section key={product.id} className="bundle">
          <h2 className="fc-heading">{product.title}</h2>
          <p>{product.summary}</p>
          <p className="bundle-price">
            {product.originalPriceLabel ? <s>{product.originalPriceLabel}</s> : null}
            <strong>{product.priceLabel}</strong>
          </p>
          <Link href={`/products/${product.id}`} className="fc-more">
            자세히 보기
          </Link>
        </section>
      ))}
      <p className="page-note">{[siteInfo.access && `수강 기간은 ${siteInfo.access}입니다.`, LESSON_REFUND_SHORT].filter(Boolean).join(" ")}</p>
    </main>
  );
}
