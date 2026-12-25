import type { AllowanceView, CoachHoursView, Concern, SlotDayView } from "@/lib/course/types";

/** 앞으로 며칠까지 시간을 잡는지. */
export const OPEN_DAYS = 14;
/** 코치가 원고를 읽을 시간. 이만큼 남지 않은 시간은 고를 수 없다. */
export const LEAD_HOURS = 24;
/** 첫 한 문단에 드는 시간(분). */
export const FIRST_MINUTES = 20;
/** 만난 날부터 며칠 뒤에 원고를 지우는지. */
export const KEEP_DAYS = 90;
export const keepText = `보낸 글은 코치만 봅니다. 만난 날부터 ${KEEP_DAYS}일이 지나면 지웁니다.`;
/** 답을 기다리는 원고는 한 사람에 두 장까지. */
export const WAITING_LIMIT = 2;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

export const concerns: { id: Concern; label: string; hint: string }[] = [
  { id: "long", label: "길다", hint: "줄이고 싶은데 뺄 말을 못 찾겠어요" },
  { id: "awkward", label: "어색하다", hint: "읽으면 걸리는데 이유를 모르겠어요" },
  { id: "start", label: "시작을 못 하겠다", hint: "첫 문장이 자꾸 겉돌아요" },
];
export const concernLabel = (id: Concern) => concerns.find((item) => item.id === id)?.label ?? "";

export const manuscriptStatus = { sent: "코치가 읽는 중", returned: "돌아옴", canceled: "취소함" } as const;

/** 한국 날짜 하루를 YYYY-MM-DD 로. 어디서 열어도 한국 시간으로 센다. */
export const seoulDate = (time: Date | number) => new Date(Number(time) + 9 * HOUR).toISOString().slice(0, 10);
const partsOf = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month, day, weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay() };
};
export function dayLabel(date: string) {
  const { month, day, weekday } = partsOf(date);
  return `${month}월 ${day}일 ${weekdays[weekday]}요일`;
}
export const slotLabel = (time: Date | number) =>
  `${dayLabel(seoulDate(time))} ${new Date(Number(time) + 9 * HOUR).toISOString().slice(11, 16)}`;
export const deleteLabel = (from: Date | number) => {
  const { year, month, day } = partsOf(seoulDate(Number(from) + KEEP_DAYS * DAY));
  return `${year}년 ${month}월 ${day}일`;
};

/** 두 주 안의 날과 시각. 쉬는 날도 자리를 지켜 달력처럼 보이게 한다. */
export function openDays(hours: CoachHoursView, taken: ReadonlySet<string>, now = Date.now()): SlotDayView[] {
  const first = Date.parse(`${seoulDate(now)}T00:00:00+09:00`);
  return Array.from({ length: OPEN_DAYS }, (_, i) => {
    const date = seoulDate(first + (i + 1) * DAY);
    const { day, weekday } = partsOf(date);
    const times = hours.daysOff.includes(date) ? [] : (hours.weekly[weekday] ?? []).toSorted();
    return {
      date,
      day,
      weekday: weekdays[weekday],
      label: dayLabel(date),
      times: times.map((label) => {
        const startsAt = new Date(`${date}T${label}:00+09:00`).toISOString();
        return { startsAt, label, open: !taken.has(startsAt) && Date.parse(startsAt) - now >= LEAD_HOURS * HOUR };
      }),
    };
  });
}
export const isOpen = (days: readonly SlotDayView[], startsAt: string) =>
  days.some((day) => day.times.some((time) => time.open && time.startsAt === new Date(startsAt).toISOString()));

/**
 * 이번에 보내면 어디서 한 번을 쓰는지. 첫 한 문단은 그냥 보내고, 그다음부터는 먼저 신청한 과정의 횟수를 쓴다.
 * `used` 는 취소하지 않은 원고의 과정 id 목록이고, 첫 한 문단은 null 이다.
 */
export function allowanceOf(
  enrolled: readonly { courseId: string; title: string; sessions: number; minutes: number }[],
  used: readonly (string | null)[],
): AllowanceView {
  if (!used.includes(null)) return { source: "first", courseId: null, courseTitle: null, left: 1, minutes: FIRST_MINUTES };
  for (const course of enrolled) {
    const left = course.sessions - used.filter((id) => id === course.courseId).length;
    if (left > 0) return { source: "course", courseId: course.courseId, courseTitle: course.title, left, minutes: course.minutes };
  }
  return { source: "none", courseId: null, courseTitle: null, left: 0, minutes: 0 };
}

/** 남은 횟수만큼 돌려준다. 1원 단위는 받은 쪽이 손해 보지 않게 올린다. */
export const sessionRefund = (paid: number, sessions: number, used: number) =>
  sessions <= 0 ? paid : Math.ceil((paid * Math.max(0, sessions - used)) / sessions);

const counts = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉", "열"];
/** 4 → 네 번 */
export const timesLabel = (count: number) => (counts[count] ? `${counts[count]} 번` : `${count}번`);
