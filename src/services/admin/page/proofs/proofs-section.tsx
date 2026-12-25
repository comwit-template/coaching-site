"use client";
import { Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { Switch } from "@/lib/components/ui/switch";
import type { ProofView } from "@/lib/course";
import { courseText } from "@/lib/ui-text";
import { AdminPage, AdminPageHeader, AdminSection } from "@/services/admin/_components";
import { IconAction } from "@/services/admin/_components/course";
import { placeLabels } from "./places";
export function ProofsSection(props: {
  proofs: ProofView[];
  busy: boolean;
  onRefresh(): void;
  onCreate(): void;
  onEdit(proof: ProofView): void;
  onToggle(proof: ProofView): void;
  onRemove(id: string): void;
}) {
  return (
    <AdminPage width="5xl">
      <AdminPageHeader
        title="첫 화면과 견본"
        action={
          <div className="flex items-center gap-2">
            <IconAction icon={RefreshCw} label={courseText.refresh} onClick={props.onRefresh} />
            <Button size="sm" onClick={props.onCreate}>
              <Plus className="size-4" aria-hidden="true" />
              원고 등록
            </Button>
          </div>
        }
      />
      <AdminSection title="원고" flush>
        {props.proofs.length ? (
          <ul className="divide-y divide-border">
            {props.proofs.map((proof) => (
              <li key={proof.id} className="flex items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-semibold">
                    {proof.title}
                    <span className="ml-2 font-normal text-muted-foreground">{placeLabels[proof.place]}</span>
                  </p>
                  <p className="truncate text-body-sm text-soft-foreground">{proof.body}</p>
                  <p className="text-caption text-muted-foreground">부호 {proof.marks.length}개</p>
                </div>
                <Switch checked={proof.active} disabled={props.busy} onCheckedChange={() => props.onToggle(proof)} aria-label={`${proof.title} 공개`} />
                <IconAction icon={Pencil} label={courseText.edit} onClick={() => props.onEdit(proof)} disabled={props.busy} />
                <IconAction icon={Trash2} label="삭제" onClick={() => props.onRemove(proof.id)} disabled={props.busy} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState className="m-4 py-10" title="등록한 원고가 없습니다" />
        )}
      </AdminSection>
    </AdminPage>
  );
}
