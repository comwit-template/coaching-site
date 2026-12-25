import Link from "next/link";
import { Button } from "@/lib/components/ui/button";

/** 견본 플랫폼에서 로그인·가입 주소로 바로 들어왔을 때 보여 준다. */
export function SampleNotice({ title }: { title: string }) {
  return (
    <main className="fc-narrow">
      <h1 className="fc-page-title">{title}</h1>
      <p className="mb-6 text-body text-soft-foreground">
        지금은 로그인하지 않아도 모두 볼 수 있어요. 신청한 과정과 보낸 원고는 이
        브라우저에 남습니다.
      </p>
      <Button asChild>
        <Link href="/send">한 문단 보내기</Link>
      </Button>
    </main>
  );
}
