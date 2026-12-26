"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SheetLine } from "@/lib/components/sheet-line";
import { Button } from "@/lib/components/ui/button";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { Label } from "@/lib/components/ui/label";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { TextField } from "@/lib/components/ui/text-field";
import { Textarea } from "@/lib/components/ui/textarea";
import type { Concern } from "@/lib/course";
import { sampleCourse } from "@/lib/course-mode";
import { concerns, keepText, practiceNotice, LEAD_HOURS } from "@/lib/manuscript/desk";
import { isBlank, toCells } from "@/lib/manuscript/proof";
import { siteText } from "@/lib/ui-text";
import { useManuscripts } from "@/services/app/state/manuscripts";
import { useDraft } from "@/services/app/_components/use-draft";
import { useVisitorRefresh } from "@/services/app/_components/visitor-only";
import { WritingPad } from "@/services/app/_components/writing-pad";
import { useUser } from "@/services/app/state/user";
import { TimePicker } from "./time-picker";

// 한 문단 보내기. 원고지 → 무엇이 걸리는지 → 코치의 빈 시간 → 보내기.
// 읽는 상태: useManuscripts slots(.load)·allowance(.load)·isSaving·error, useUser me. 쓰던 글은 이 브라우저에 남는다(use-draft).
export default function Send() {
  const router = useRouter();
  const me = useUser((state) => state.me.data);
  const desk = useManuscripts((state) => ({
    slots: state.slots.load(),
    allowance: state.allowance.load(),
    isSaving: state.isSaving,
    error: state.error,
    actions: state.actions,
  }));
  useVisitorRefresh(() => desk.actions.refresh(), "send");
  const [body, setBody] = useDraft();
  const [concern, setConcern] = useState<Concern | null>(null);
  const [startsAt, setStartsAt] = useState<string | null>(null);
  const [question, setQuestion] = useState("");
  const [agreed, setAgreed] = useState(false);
  const allowance = desk.allowance.data;
  const chosen = desk.slots.data.flatMap((day) => day.times.map((time) => ({ ...time, day: day.label }))).find((time) => time.startsAt === startsAt && time.open);
  const enough = toCells(body).filter((cell) => !isBlank(cell)).length >= 10;
  const empty = desk.allowance.isSuccess && allowance.source === "none";
  // 무엇이 빠졌는지 하나씩만 알려 준다.
  const missing = !enough
    ? "공백을 제외하고 10자 이상 입력해 주세요."
    : !concern
      ? "글을 쓰면서 겪은 고민을 선택해 주세요."
      : !chosen
        ? "코칭 시간을 선택해 주세요."
        : !agreed
          ? "원고 보관에 동의해 주세요."
          : null;

  const send = async () => {
    if (missing || !concern || !chosen) return;
    const id = await desk.actions.send({ body, concern, question: question.trim(), startsAt: chosen.startsAt, agreed: true });
    if (!id) return;
    setBody("");
    router.push(`/manuscripts/${id}`);
  };

  return (
    <main className="fc-wrap fc-page send">
      <SheetLine text={siteText.pages.send} />
      <p className="send-info">
        {empty
          ? "남은 코칭 횟수가 없습니다."
          : allowance.source === "course"
            ? `${allowance.courseTitle} · ${allowance.left}회 남음 · 회당 ${allowance.minutes}분`
            : desk.allowance.isSuccess ? `첫 문단 무료 · ${allowance.minutes}분` : null}
        {sampleCourse ? <span>{practiceNotice}</span> : null}
      </p>
      <div className="send-grid">
        <WritingPad value={body} onChange={setBody} placeholder="보내려다 지운 문장부터 적어도 됩니다." describedBy="send-count" className="send-pad" />
        <div className="send-steps">
          <section>
            <h2 className="fc-heading" id="concern">
              어떤 점이 고민인가요?
            </h2>
            <div className="concerns" role="group" aria-labelledby="concern">
              {concerns.map((item) => (
                <Button key={item.id} variant="plain" size="none" type="button" aria-pressed={concern === item.id} onClick={() => setConcern(item.id)}>
                  <b>
                    {item.label}
                    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M18 7C44-1 88 1 95 17S66 39 38 37 1 27 5 15 34 2 62 4" pathLength={1} vectorEffect="non-scaling-stroke" />
                    </svg>
                  </b>
                  <span>{item.hint}</span>
                </Button>
              ))}
            </div>
          </section>
          <section>
            <h2 className="fc-heading">코칭 시간</h2>
            <p className="send-info">한국 시간 기준 · 시작 {LEAD_HOURS}시간 전까지 예약 가능</p>
            {desk.slots.isError ? (
              <p role="alert">
                {desk.slots.error}{" "}
                <Button variant="plain" size="none" type="button" className="fc-more" onClick={() => void desk.actions.refresh()}>
                  다시 불러오기
                </Button>
              </p>
            ) : desk.slots.data.length === 0 ? (
              <Skeleton className="h-40 w-full" />
            ) : (
              <TimePicker days={desk.slots.data} value={startsAt} onChange={setStartsAt} />
            )}
          </section>
          <section>
            <TextField label="코치에게 덧붙일 말 (선택)">
              <Textarea value={question} maxLength={300} rows={2} placeholder="누가 읽는 글인지, 어떤 답을 받고 싶은지 알려 주세요." onChange={(event) => setQuestion(event.target.value)} />
            </TextField>
            <Label className="send-agree font-normal">
              <Checkbox checked={agreed} onCheckedChange={setAgreed} />
              <span>{sampleCourse ? "이 브라우저에 원고를 보관하는 데 동의합니다." : `원고 보관에 동의합니다. ${keepText}`}</span>
            </Label>
          </section>
          <div className="send-bar">
            {empty ? (
              <>
                <p>{sampleCourse ? "첫 문단을 이미 저장했습니다. 다음 문단을 쓰려면 코칭 과정 신청을 체험해 보세요." : "첫 문단을 이미 제출했습니다. 추가 첨삭을 원하시면 코칭 과정을 신청해 주세요."}</p>
                <Link href="/courses" className="fc-button">
                  과정 고르기
                </Link>
              </>
            ) : !me && !sampleCourse ? (
              <>
                <p>로그인 후 작성한 원고를 이어서 보낼 수 있습니다.</p>
                <Link href="/login" className="fc-button">
                  로그인하기
                </Link>
              </>
            ) : (
              <>
                <p role="status">
                  {desk.error ??
                    missing ??
                    `${chosen!.day} ${chosen!.label} · ${allowance.minutes}분 · ${allowance.source === "first" ? "첫 문단 무료" : `${allowance.courseTitle} 1회 사용`}`}
                </p>
                <Button variant="plain" size="none" type="button" className="fc-button" disabled={Boolean(missing) || desk.isSaving} onClick={() => void send()}>
                  {desk.isSaving ? "저장 중" : sampleCourse ? "예약 체험하기" : "원고 보내고 예약하기"}
                </Button>
                {sampleCourse ? <small>{practiceNotice}</small> : null}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
