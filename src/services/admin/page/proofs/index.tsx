"use client";
import { QueryMessage } from "@/services/admin/_components/course";
import { useAdminProofs } from "@/services/admin/state/proofs";
import { ProofEditor } from "./proof-editor";
import { ProofsSection } from "./proofs-section";
export default function ProofsPage() {
  const proofs = useAdminProofs((s) => ({ list: s.list.load(), draft: s.draft, busy: s.isSaving, error: s.error, actions: s.actions }));
  if (proofs.draft)
    return (
      <ProofEditor
        draft={proofs.draft}
        busy={proofs.busy}
        error={proofs.error}
        onChange={proofs.actions.setDraft}
        onSave={() => void proofs.actions.save()}
        onClose={proofs.actions.close}
      />
    );
  return (
    <QueryMessage isError={proofs.list.isError} isLoading={proofs.list.isLoading} error={proofs.list.error} onRetry={() => void proofs.actions.refresh()}>
      <ProofsSection
        proofs={proofs.list.data}
        busy={proofs.busy}
        onRefresh={() => void proofs.actions.refresh()}
        onCreate={proofs.actions.openNew}
        onEdit={proofs.actions.edit}
        onToggle={(proof) => void proofs.actions.toggleActive(proof)}
        onRemove={(id) => void proofs.actions.remove(id)}
      />
    </QueryMessage>
  );
}
