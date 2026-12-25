import type { Query } from "@comwit/state";
import type { ProofInput, ProofView } from "@/lib/course";
export type * from "@/lib/course";
export type DomainState = {
  list: Query<ProofView[]>;
  /** 고치는 중인 원고. null 이면 목록을 본다. */
  draft: ProofInput | null;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  refresh(): Promise<void>;
  openNew(): void;
  edit(proof: ProofView): void;
  close(): void;
  setDraft(patch: Partial<ProofInput>): void;
  save(): Promise<void>;
  toggleActive(proof: ProofView): Promise<void>;
  remove(id: string): Promise<void>;
};
