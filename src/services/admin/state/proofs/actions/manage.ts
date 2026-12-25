import { action } from "@comwit/state";
import { proofSchema, type ProofInput, type ProofView } from "@/lib/course";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import { adminProofs as api } from "@/services/admin/api/proofs";
import { domain } from "../model";
import type { DomainActions } from "../types";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async refresh() {
      await this.model.list.refetch();
    }
    openNew() {
      this.model.error = null;
      this.model.draft = { title: "", kind: "", body: "", marks: [], place: "sample", position: this.model.list.data.length, active: true };
    }
    edit(proof: ProofView) {
      this.model.error = null;
      this.model.draft = { ...proof };
    }
    close() {
      if (!this.model.isSaving) this.model.draft = null;
    }
    setDraft(patch: Partial<ProofInput>) {
      if (this.model.draft) this.model.draft = { ...this.model.draft, ...patch };
    }
    async save() {
      const parsed = proofSchema.safeParse(this.model.draft);
      if (!parsed.success) {
        this.model.error = parsed.error.issues[0].message;
        return;
      }
      await mutate(
        this.model,
        async () => {
          await api.save(parsed.data);
          this.model.draft = null;
          await this.refresh();
        },
        "원고를 저장했습니다.",
      );
    }
    async toggleActive(proof: ProofView) {
      await mutate(
        this.model,
        async () => {
          await api.save({ ...proof, active: !proof.active });
          await this.refresh();
        },
        proof.active ? "원고를 숨겼습니다." : "원고를 공개했습니다.",
      );
    }
    async remove(id: string) {
      const agreed = await popup.confirm({
        title: "원고를 삭제할까요?",
        description: "삭제한 원고는 되돌릴 수 없습니다.",
        destructive: true,
      });
      if (!agreed) return;
      await mutate(
        this.model,
        async () => {
          await api.remove(id);
          await this.refresh();
        },
        "원고를 삭제했습니다.",
      );
    }
  }
  return new ManageActions();
});
