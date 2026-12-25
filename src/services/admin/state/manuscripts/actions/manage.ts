import { action } from "@comwit/state";
import type { CoachHoursView, ListFilter, ManuscriptView, Mark } from "@/lib/course";
import { mutate } from "@/lib/course-state";
import { adminManuscripts as api } from "@/services/admin/api/manuscripts";
import { domain } from "../model";
import type { DomainActions } from "../types";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    setFilter(filter: Partial<ListFilter>) {
      this.model.filter = { ...this.model.filter, ...filter };
      this.model.page = 1;
    }
    setPage(page: number) {
      this.model.page = page;
    }
    async refresh() {
      await Promise.all([this.model.list.refetch(), this.model.hours.refetch()]);
    }
    edit(manuscript: ManuscriptView) {
      this.model.error = null;
      this.model.open = manuscript;
      this.model.marks = manuscript.marks;
      this.model.letter = manuscript.letter;
    }
    close() {
      if (!this.model.isSaving) this.model.open = null;
    }
    setMarks(marks: Mark[]) {
      this.model.marks = marks;
    }
    setLetter(letter: string) {
      this.model.letter = letter;
    }
    async giveBack() {
      const { open, marks, letter } = this.model;
      if (!open) return;
      await mutate(
        this.model,
        async () => {
          await api.giveBack({ id: open.id, marks: [...marks], letter });
          this.model.open = null;
          await this.refresh();
        },
        "고친 원고를 돌려주었습니다.",
      );
    }
    async saveHours(hours: CoachHoursView) {
      await mutate(
        this.model,
        async () => {
          await api.saveHours(hours);
          await this.model.hours.refetch();
        },
        "코치 시간을 저장했습니다.",
      );
    }
  }
  return new ManageActions();
});
