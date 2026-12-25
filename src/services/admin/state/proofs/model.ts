import { model, query } from "@comwit/state";
import type { ProofView } from "@/lib/course";
import { adminProofs as api } from "@/services/admin/api/proofs";
import type { DomainState } from "./types";
export const domain = model<DomainState>({
  list: query<ProofView[]>({ initialData: [], queryFn: () => api.findAll() }),
  draft: null,
  isSaving: false,
  error: null,
});
