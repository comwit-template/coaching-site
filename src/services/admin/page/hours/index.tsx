"use client";
import { QueryMessage } from "@/services/admin/_components/course";
import { useAdminManuscripts } from "@/services/admin/state/manuscripts";
import { HoursSection } from "./hours-section";
export default function HoursPage() {
  const desk = useAdminManuscripts((s) => ({ hours: s.hours.load(), busy: s.isSaving, error: s.error, actions: s.actions }));
  return (
    <QueryMessage isError={desk.hours.isError} isLoading={desk.hours.isLoading} error={desk.hours.error} onRetry={() => void desk.actions.refresh()}>
      <HoursSection
        key={JSON.stringify(desk.hours.data)}
        hours={desk.hours.data}
        busy={desk.busy}
        error={desk.error}
        onSave={(hours) => void desk.actions.saveHours(hours)}
      />
    </QueryMessage>
  );
}
