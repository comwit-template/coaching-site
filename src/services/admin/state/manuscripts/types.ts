import type { Query } from "@comwit/state";
import type { CoachHoursView, ListFilter, ManuscriptView, Mark } from "@/lib/course";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type * from "@/lib/course";
export type ListArgs = { filter: ListFilter; pageable: PageRequest };
export type DomainState = {
  list: Query<Pageable<ManuscriptView>, ListArgs>;
  filter: ListFilter;
  page: number;
  hours: Query<CoachHoursView>;
  /** 고치는 중인 원고와 부호. */
  open: ManuscriptView | null;
  marks: Mark[];
  letter: string;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  setFilter(filter: Partial<ListFilter>): void;
  setPage(page: number): void;
  refresh(): Promise<void>;
  edit(manuscript: ManuscriptView): void;
  close(): void;
  setMarks(marks: Mark[]): void;
  setLetter(letter: string): void;
  giveBack(): Promise<void>;
  saveHours(hours: CoachHoursView): Promise<void>;
};
