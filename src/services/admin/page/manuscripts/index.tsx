"use client";
import { useAdminManuscripts } from "@/services/admin/state/manuscripts";
import { ManuscriptsSection } from "./manuscripts-section";
import { ReturnSection } from "./return-section";
export default function ManuscriptsPage() {
  const desk = useAdminManuscripts((s) => ({
    list: s.list.load({ filter: s.filter, pageable: { page: s.page, limit: 20 } }),
    filter: s.filter,
    open: s.open,
    marks: s.marks,
    letter: s.letter,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  if (desk.open)
    return (
      <ReturnSection
        manuscript={desk.open}
        marks={desk.marks}
        letter={desk.letter}
        busy={desk.busy}
        error={desk.error}
        onMarks={desk.actions.setMarks}
        onLetter={desk.actions.setLetter}
        onReturn={() => void desk.actions.giveBack()}
        onClose={desk.actions.close}
      />
    );
  return (
    <ManuscriptsSection
      query={desk.list}
      filter={desk.filter}
      onFilter={desk.actions.setFilter}
      onPage={desk.actions.setPage}
      onRefresh={() => void desk.actions.refresh()}
      onEdit={desk.actions.edit}
    />
  );
}
