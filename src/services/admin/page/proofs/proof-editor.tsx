"use client";
import { ArrowLeft, Save } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/lib/components/ui/select";
import { TextField } from "@/lib/components/ui/text-field";
import type { ProofInput, ProofPlace } from "@/lib/course";
import { shiftMarks, toCells } from "@/lib/manuscript/proof";
import { AdminPage, AdminPageHeader, AdminSection, MarkEditor } from "@/services/admin/_components";
import { placeCells, placeLabels } from "./places";
export function ProofEditor(props: {
  draft: ProofInput;
  busy: boolean;
  error: string | null;
  onChange(patch: Partial<ProofInput>): void;
  onSave(): void;
  onClose(): void;
}) {
  const d = props.draft;
  const over = toCells(d.body).length - placeCells[d.place];
  return (
    <AdminPage width="6xl">
      <AdminPageHeader
        title={d.id ? "원고 수정" : "원고 등록"}
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={props.onClose} disabled={props.busy}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              목록
            </Button>
            <Button size="sm" onClick={props.onSave} disabled={props.busy || over > 0}>
              <Save className="size-4" aria-hidden="true" />
              저장
            </Button>
          </div>
        }
      />
      {props.error ? <Alert tone="destructive">{props.error}</Alert> : null}
      {over > 0 ? <Alert tone="warning">이 자리에는 {placeCells[d.place]}자까지 들어갑니다. {over}자를 줄여 주세요.</Alert> : null}
      <AdminSection title="원고 정보">
        <div className="grid gap-3 sm:grid-cols-4">
          <TextField label="자리">
            <Select value={d.place} onValueChange={(place) => props.onChange({ place: place as ProofPlace })}>
              <SelectTrigger className="w-full" aria-label="자리">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(placeLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </TextField>
          <TextField label="제목" required>
            <Input value={d.title} maxLength={60} onChange={(e) => props.onChange({ title: e.target.value })} />
          </TextField>
          <TextField label="글의 쓰임" helperText="보고, 메일, 소개처럼 짧게">
            <Input value={d.kind} maxLength={20} onChange={(e) => props.onChange({ kind: e.target.value })} />
          </TextField>
          <TextField label="순서">
            <Input type="number" min={0} max={1000} value={d.position} onChange={(e) => props.onChange({ position: Math.max(0, Math.trunc(Number(e.target.value) || 0)) })} />
          </TextField>
        </div>
      </AdminSection>
      <AdminSection title="고치기">
        <MarkEditor
          body={d.body}
          marks={d.marks}
          onMarks={(marks) => props.onChange({ marks })}
          onBody={(body) => props.onChange({ body, marks: shiftMarks(d.marks, d.body, body) })}
        />
      </AdminSection>
    </AdminPage>
  );
}
