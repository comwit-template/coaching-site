"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft, Eraser, MessageSquareText, PencilLine, Plus, Trash2 } from "lucide-react";
import { ProofSheet } from "@/lib/components/proof-sheet";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { SegmentedControl } from "@/lib/components/ui/segmented-control";
import { TextField } from "@/lib/components/ui/text-field";
import { Textarea } from "@/lib/components/ui/textarea";
import { cellAt } from "@/lib/manuscript/writing";
import { checkMarks, markNames, markSummary, readProof, toCells, type Mark, type MarkKind } from "@/lib/manuscript/proof";

const tools: { kind: MarkKind; icon: typeof Eraser }[] = [
  { kind: "cut", icon: Eraser },
  { kind: "swap", icon: PencilLine },
  { kind: "add", icon: Plus },
  { kind: "move", icon: ArrowRightLeft },
  { kind: "note", icon: MessageSquareText },
];

/**
 * 교정 부호를 거는 책상. 원고에서 말을 고르고(끌거나 Shift+화살표) 부호를 누른 다음 이유를 적는다.
 * 원고를 고칠 수 있는 자리(`onBody`)에서는 고친 만큼 부호의 자리도 따라간다.
 */
export function MarkEditor({
  body,
  marks,
  onMarks,
  onBody,
}: {
  body: string;
  marks: readonly Mark[];
  onMarks(marks: Mark[]): void;
  onBody?(body: string): void;
}) {
  const cells = useMemo(() => toCells(body), [body]);
  const proof = useMemo(() => {
    try {
      return readProof(body, marks);
    } catch {
      return readProof(body, []);
    }
  }, [body, marks]);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [draft, setDraft] = useState<Mark | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"marked" | "clean">("marked");
  const [active, setActive] = useState<string | null>(null);
  const word = (mark: Pick<Mark, "from" | "to">) => cells.slice(mark.from, mark.to).join("");
  const begin = (kind: MarkKind) => {
    const [from, to] = range;
    if (kind !== "add" && from === to) return setError("원고에서 부호를 걸 말을 먼저 골라 주세요.");
    setError(null);
    setDraft({ id: crypto.randomUUID().slice(0, 8), kind, from, to: kind === "add" ? from : to, reason: "" });
  };
  const keep = () => {
    if (!draft) return;
    if (!draft.reason.trim()) return setError("고친 이유를 적어 주세요.");
    try {
      onMarks(checkMarks(cells.length, [...marks.filter((mark) => mark.id !== draft.id), draft]));
      setDraft(null);
      setError(null);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "부호를 확인해 주세요.");
    }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="space-y-4">
        <TextField label="원고" helperText={`${cells.length}자`}>
          <Textarea
            value={body}
            rows={8}
            // readOnly 면 자판으로 말을 고를 수 없어, 커서는 두고 입력만 막는다.
            aria-readonly={!onBody}
            onBeforeInput={(event) => {
              if (!onBody) event.preventDefault();
            }}
            className="text-body leading-relaxed"
            onChange={(event) => onBody?.(event.target.value)}
            onSelect={(event) => {
              const { value, selectionStart, selectionEnd } = event.currentTarget;
              setRange([cellAt(value, selectionStart), cellAt(value, selectionEnd)]);
            }}
          />
        </TextField>
        <div className="flex flex-wrap gap-2" role="group" aria-label="교정 부호">
          {tools.map(({ kind, icon: Icon }) => (
            <Button key={kind} type="button" size="sm" variant={draft?.kind === kind ? "default" : "outline"} onClick={() => begin(kind)}>
              <Icon className="size-3.5" aria-hidden="true" />
              {markNames[kind]}
            </Button>
          ))}
        </div>
        {draft ? (
          <div className="space-y-3 rounded-control bg-secondary p-4">
            <p className="text-body-sm font-semibold">
              {markNames[draft.kind]}
              {draft.from === draft.to ? ` ${draft.from + 1}번째 칸 앞` : ` “${word(draft)}”`}
            </p>
            {draft.kind === "swap" || draft.kind === "add" ? (
              <TextField label={draft.kind === "swap" ? "이렇게 바꿉니다" : "이 말을 넣습니다"}>
                <Input value={draft.text ?? ""} maxLength={200} onChange={(event) => setDraft({ ...draft, text: event.target.value })} />
              </TextField>
            ) : null}
            {draft.kind === "move" ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" size="sm" variant="outline" onClick={() => setDraft({ ...draft, at: range[0] })}>
                  커서 자리로 옮기기
                </Button>
                <span className="text-body-sm text-soft-foreground">
                  {draft.at === undefined
                    ? "옮길 자리에 커서를 두고 누르세요."
                    : `“${cells.slice(draft.at, draft.at + 6).join("")}” 앞으로 갑니다.`}
                </span>
              </div>
            ) : null}
            <TextField label="고친 이유">
              <Textarea value={draft.reason} rows={2} maxLength={300} onChange={(event) => setDraft({ ...draft, reason: event.target.value })} />
            </TextField>
            <div className="flex gap-2">
              <Button type="button" size="sm" onClick={keep}>
                부호 남기기
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setDraft(null)}>
                취소
              </Button>
            </div>
          </div>
        ) : null}
        {error ? <Alert tone="destructive">{error}</Alert> : null}
        <ol className="divide-y divide-border">
          {proof.marks.map((mark, i) => (
            <li key={mark.id} className="flex items-start gap-2 py-3" data-active={mark.id === active || undefined}>
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setActive(mark.id === active ? null : mark.id)}>
                <span className="block text-body-sm font-medium">
                  {i + 1}. {markNames[mark.kind]} {markSummary(mark, cells)}
                </span>
                <span className="block text-body-sm text-soft-foreground">{mark.reason}</span>
              </button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`${i + 1}번 부호 고치기`}
                onClick={() => {
                  setError(null);
                  setDraft(mark);
                }}
              >
                <PencilLine className="size-4" aria-hidden="true" />
              </Button>
              <Button type="button" size="icon" variant="ghost" aria-label={`${i + 1}번 부호 지우기`} onClick={() => onMarks(marks.filter((item) => item.id !== mark.id))}>
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ol>
      </div>
      <div className="space-y-4">
        <SegmentedControl
          options={[
            { value: "marked", label: "고친 자국" },
            { value: "clean", label: "고친 글만" },
          ]}
          value={view}
          onValueChange={setView}
        />
        <ProofSheet proof={proof} view={view} active={active} onPick={(id) => setActive(id === active ? null : id)} numbered minRows={3} />
      </div>
    </div>
  );
}
