"use client";

import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import type { SlotDayView } from "@/lib/course";

/** 내일부터 두 주. 날을 고르면 그날의 시각이 나온다. 찬 시각은 자리를 남겨 두고 누르지 못하게 한다. */
export function TimePicker({ days, value, onChange }: { days: SlotDayView[]; value: string | null; onChange: (startsAt: string) => void }) {
  const free = (day: SlotDayView) => day.times.some((time) => time.open);
  const [picked, setPicked] = useState<string | null>(null);
  const day =
    days.find((item) => item.date === picked) ??
    days.find((item) => item.times.some((time) => time.startsAt === value)) ??
    days.find(free) ??
    days[0];
  return (
    <div className="times">
      <div className="times-days" role="group" aria-label="날짜">
        {days.map((item) => (
          <Button
            key={item.date}
            variant="plain"
            size="none"
            type="button"
            disabled={!free(item)}
            aria-pressed={item.date === day.date}
            aria-label={`${item.label}${free(item) ? "" : ", 빈 시간 없음"}`}
            onClick={() => setPicked(item.date)}
          >
            <span>{item.weekday}</span>
            <b>{item.day}</b>
          </Button>
        ))}
      </div>
      <p className="times-label">{day.label}</p>
      <div className="times-hours" role="group" aria-label={`${day.label} 시각`}>
        {day.times.map((time) => (
          <Button
            key={time.startsAt}
            variant="plain"
            size="none"
            type="button"
            disabled={!time.open}
            aria-pressed={time.startsAt === value}
            aria-label={time.open ? time.label : `${time.label}, 선택할 수 없는 시간`}
            onClick={() => onChange(time.startsAt)}
          >
            {time.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
