import { model, query } from "@comwit/state";
import { allowanceOf } from "@/lib/manuscript/desk";
import type { AllowanceView, ManuscriptView, ProofView, SlotDayView } from "@/lib/course";
import { manuscripts as api } from "../source";
import type { DomainState } from "./types";
export const domain = model<DomainState>({
  proofs: query<ProofView[]>({ initialData: [], queryFn: () => api.proofs() }),
  slots: query<SlotDayView[]>({ initialData: [], queryFn: () => api.slots() }),
  allowance: query<AllowanceView>({ initialData: allowanceOf([], []), queryFn: () => api.allowance() }),
  list: query<ManuscriptView[]>({ initialData: [], queryFn: () => api.findAll() }),
  detail: query<ManuscriptView | null, string>({ initialData: null, queryFn: (id) => api.find(id) }),
  isSaving: false,
  error: null,
});
