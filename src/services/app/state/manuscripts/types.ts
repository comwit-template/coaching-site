import type { Query } from "@comwit/state";
import type { AllowanceView, ManuscriptInput, ManuscriptView, ProofView, SlotDayView } from "@/lib/course";
export type * from "@/lib/course";
export type DomainState = {
  proofs: Query<ProofView[]>;
  slots: Query<SlotDayView[]>;
  allowance: Query<AllowanceView>;
  list: Query<ManuscriptView[]>;
  detail: Query<ManuscriptView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  /** 보낸 원고의 id. 실패하면 null 이고 이유는 `error` 에 남는다. */
  send(input: ManuscriptInput): Promise<string | null>;
  cancel(id: string): Promise<void>;
  erase(id: string): Promise<void>;
  /** 브라우저에만 있는 기록을 다시 읽는다. */
  refresh(): Promise<void>;
};
