"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProofView } from "@/lib/course";
import { Button } from "@/lib/components/ui/button";
import { ProofReader } from "@/services/app/_components/proof-reader";

export function SamplesSection({ samples }: { samples: ProofView[] }) {
  const [id, setId] = useState(samples[0].id);
  const sample = samples.find((item) => item.id === id) ?? samples[0];
  return (
    <section className="band fc-wrap">
      <div className="band-head">
        <h2 className="fc-title">교정 전후와 수정 이유</h2>
        <div className="picks" role="group" aria-label="교정 사례 고르기">
          {samples.map((item) => (
            <Button key={item.id} variant="plain" size="none" type="button" aria-pressed={item.id === sample.id} onClick={() => setId(item.id)}>
              {item.kind || item.title}
            </Button>
          ))}
        </div>
      </div>
      <ProofReader key={sample.id} body={sample.body} marks={sample.marks} />
      <p className="band-more">
        <Link href="/samples" className="fc-more">
          교정 사례 모두 보기
        </Link>
      </p>
    </section>
  );
}
