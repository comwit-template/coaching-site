import Link from "next/link";
import { Button } from "@/lib/components/ui/button";

/** 견본 플랫폼에서 로그인·가입 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="fc-narrow">
      <h1 className="fc-page-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        로그인 없이 체험할 수 있습니다. 원고와 체험 내역은 이 브라우저에만 저장하며 실제 신청, 예약, 결제는 진행하지 않습니다.
      </p>
      <Button asChild>
        <Link href="/send">한 문단 보내기</Link>
      </Button>
    </main>
  );
}
