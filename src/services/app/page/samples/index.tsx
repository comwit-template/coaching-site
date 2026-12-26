"use client";

import Link from "next/link";
import { SheetLine } from "@/lib/components/sheet-line";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";
import { ProofReader } from "@/services/app/_components/proof-reader";

// 읽는 상태: useManuscripts proofs(.suspend). 견본은 관리자 「고친 글 견본」에서 고친다.
export default function Samples() {
  const proofs = useManuscripts((state) => state.proofs.suspend()).data;
  return (
    <main className="fc-wrap fc-page">
      <SheetLine text={siteText.pages.samples} />
      <p className="page-lead">
        파란 교정 부호를 누르면 수정 이유를 볼 수 있습니다. 보내 주신 원고는 동의 없이 공개하지 않습니다.
      </p>
      {proofs
        .filter((proof) => proof.place === "sample")
        .map((proof) => (
          <section key={proof.id} className="sample">
            <h2 className="fc-heading">{proof.title}</h2>
            <ProofReader body={proof.body} marks={proof.marks} />
          </section>
        ))}
      <p className="page-next">
        <Link href="/send" className="fc-button">
          내 문단 보내기
        </Link>
      </p>
    </main>
  );
}

export function SamplesSkeleton() {
  return (
    <main className="fc-wrap fc-page" aria-busy="true">
      <SheetLine text={siteText.pages.samples} />
      <Skeleton className="mt-10 h-96 w-full" />
    </main>
  );
}
