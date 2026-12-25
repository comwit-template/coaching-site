import { action } from "@comwit/state";
import type { ManuscriptInput } from "@/lib/course";
import { mutate } from "@/lib/course-state";
import { popup } from "@/lib/popup";
import { manuscripts as api } from "../../source";
import { domain } from "../model";
import type { DomainActions } from "../types";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async refresh() {
      await Promise.all([
        this.model.slots.refetch(),
        this.model.allowance.refetch(),
        this.model.list.refetch(),
        this.model.detail.refetch(),
      ]);
    }
    async send(input: ManuscriptInput) {
      let id: string | null = null;
      await mutate(this.model, async () => {
        id = await api.send(input);
      });
      // 다른 분이 먼저 잡았으면 빈 시간을 새로 받아 고를 수 있게 한다.
      await this.refresh();
      return id;
    }
    async cancel(id: string) {
      const agreed = await popup.confirm({
        title: "보낸 원고를 취소할까요?",
        description: "잡은 시간은 비우고 횟수는 그대로 돌아옵니다.",
      });
      if (!agreed) return;
      await mutate(
        this.model,
        async () => {
          await api.cancel(id);
          await this.refresh();
        },
        "취소했어요.",
      );
    }
    async erase(id: string) {
      const agreed = await popup.confirm({
        title: "이 원고를 지울까요?",
        description: "글과 고친 자국을 모두 지웁니다. 되돌릴 수 없어요.",
        destructive: true,
      });
      if (!agreed) return;
      await mutate(
        this.model,
        async () => {
          await api.erase(id);
          await this.refresh();
        },
        "원고를 지웠어요.",
      );
    }
  }
  return new ManageActions();
});
