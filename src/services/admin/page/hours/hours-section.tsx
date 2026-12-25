"use client";
import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { coachHoursSchema, type CoachHoursView } from "@/lib/course";
import { dayLabel } from "@/lib/manuscript/desk";
import { AdminPage, AdminPageHeader, AdminSection } from "@/services/admin/_components";
const days = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
/** 월요일부터 보여 준다. */
const order = [1, 2, 3, 4, 5, 6, 0];
export function HoursSection(props: { hours: CoachHoursView; busy: boolean; error: string | null; onSave(hours: CoachHoursView): void }) {
  const [weekly, setWeekly] = useState(props.hours.weekly.map((times) => times.join(", ")));
  const [daysOff, setDaysOff] = useState(props.hours.daysOff);
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    const parsed = coachHoursSchema.safeParse({
      weekly: weekly.map((line) => line.split(/[\s,]+/).filter(Boolean)),
      daysOff,
    });
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    setError(null);
    props.onSave(parsed.data);
  };
  return (
    <AdminPage width="4xl">
      <AdminPageHeader
        title="코치 시간"
        action={
          <Button size="sm" onClick={save} disabled={props.busy}>
            <Save className="size-4" aria-hidden="true" />
            저장
          </Button>
        }
      />
      {error || props.error ? <Alert tone="destructive">{error ?? props.error}</Alert> : null}
      <AdminSection title="요일마다 만날 수 있는 시각">
        <div className="space-y-2">
          {order.map((day) => (
            <label key={day} className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-3 text-body-sm">
              {days[day]}
              <Input
                value={weekly[day]}
                placeholder="쉬는 날"
                onChange={(event) => setWeekly(weekly.map((line, i) => (i === day ? event.target.value : line)))}
              />
            </label>
          ))}
        </div>
        <p className="mt-3 text-body-sm text-soft-foreground">19:00, 20:00처럼 쉼표로 나눠 적습니다. 비우면 그 요일은 쉽니다.</p>
      </AdminSection>
      <AdminSection title="따로 쉬는 날">
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <Input type="date" value={date} aria-label="쉬는 날" onChange={(event) => setDate(event.target.value)} />
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!date}
            onClick={() => {
              setDaysOff([...new Set([...daysOff, date])].toSorted());
              setDate("");
            }}
          >
            <Plus className="size-4" aria-hidden="true" />
            넣기
          </Button>
        </div>
        <ul className="mt-3 flex flex-wrap gap-2">
          {daysOff.map((item) => (
            <li key={item} className="inline-flex items-center gap-1 rounded-control bg-secondary pl-3 text-body-sm">
              {dayLabel(item)}
              <Button type="button" size="icon" variant="ghost" aria-label={`${dayLabel(item)} 빼기`} onClick={() => setDaysOff(daysOff.filter((day) => day !== item))}>
                <X className="size-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      </AdminSection>
    </AdminPage>
  );
}
