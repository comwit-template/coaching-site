import { keepPreviousData, model, query } from "@comwit/state";
import { emptyPage, type CoachHoursView, type ManuscriptView } from "@/lib/course";
import type { Pageable } from "@/server/repository/types";
import { adminManuscripts as api } from "@/services/admin/api/manuscripts";
import type { DomainState, ListArgs } from "./types";
export const domain = model<DomainState>({
  list: query<Pageable<ManuscriptView>, ListArgs>({
    initialData: emptyPage<ManuscriptView>(),
    queryFn: (arg) => api.findAll(arg.filter, arg.pageable),
    placeholderData: keepPreviousData,
  }),
  filter: { search: "", status: "" },
  page: 1,
  hours: query<CoachHoursView>({
    initialData: { weekly: [[], [], [], [], [], [], []], daysOff: [] },
    queryFn: () => api.hours(),
  }),
  open: null,
  marks: [],
  letter: "",
  isSaving: false,
  error: null,
});
