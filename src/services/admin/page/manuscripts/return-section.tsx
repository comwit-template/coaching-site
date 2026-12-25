"use client";
import { ArrowLeft, Send } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { TextField } from "@/lib/components/ui/text-field";
import { Textarea } from "@/lib/components/ui/textarea";
import type { ManuscriptView, Mark } from "@/lib/course";
import { AdminDefinitionList, AdminPage, AdminPageHeader, AdminSection, MarkEditor } from "@/services/admin/_components";
export function ReturnSection(props: {
  manuscript: ManuscriptView;
  marks: Mark[];
  letter: string;
  busy: boolean;
  error: string | null;
  onMarks(marks: Mark[]): void;
  onLetter(letter: string): void;
  onReturn(): void;
  onClose(): void;
}) {
  const m = props.manuscript;
  return (
    <AdminPage width="6xl">
      <AdminPageHeader
        title={`${m.writer}의 원고`}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={props.onClose} disabled={props.busy}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              목록
            </Button>
            <Button size="sm" onClick={props.onReturn} disabled={props.busy || props.marks.length === 0}>
              <Send className="size-4" aria-hidden="true" />
              {m.status === "returned" ? "다시 돌려주기" : "돌려주기"}
            </Button>
          </div>
        }
      />
      {props.error ? <Alert tone="destructive">{props.error}</Alert> : null}
      <AdminSection title="보낸 내용">
        <AdminDefinitionList
          items={[
            { label: "만나는 시간", value: `${m.startsLabel}, ${m.minutes}분` },
            { label: "걸린 것", value: m.concernLabel },
            { label: "덧붙인 말", value: m.question || "없음" },
            { label: "쓴 횟수", value: m.courseTitle ?? "첫 한 문단" },
          ]}
        />
      </AdminSection>
      <AdminSection title="고치기">
        <MarkEditor body={m.body} marks={props.marks} onMarks={props.onMarks} />
      </AdminSection>
      <AdminSection title="함께 적는 말">
        <TextField label="원고 옆에 손글씨로 나옵니다">
          <Textarea value={props.letter} rows={4} maxLength={1000} onChange={(e) => props.onLetter(e.target.value)} />
        </TextField>
      </AdminSection>
    </AdminPage>
  );
}
