import type {
  CertificateView,
  AllowanceView,
  EnrollmentView,
  ManuscriptInput,
  ManuscriptView,
  OrderView,
  PurchaseView,
  QuestionView,
  ReviewView,
} from "@/lib/course";
import type { User } from "@/services/app/api/user";
import {
  WAITING_LIMIT,
  allowanceOf,
  concernLabel,
  dayLabel,
  deleteLabel,
  isOpen,
  manuscriptStatus,
  openDays,
  seoulDate,
  slotLabel,
} from "@/lib/manuscript/desk";
import { draftMarks } from "@/lib/manuscript/proof";
import { read, write } from "./browser";
import { courseSummary, sampleData } from "./catalog";
import { returnedItem } from "./proofs";

/** 로그인 없이 쓰는 견본 수강생. 강의실과 신청 화면이 로그인한 수강생과 같은 길로 열린다. */
export const visitor: User = {
  id: "sample-student",
  name: "수강생",
  email: "sample@example.com",
  emailVerified: true,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

type Learning = {
  startedAt: number;
  lastLessonId: string | null;
  completedAt: number | null;
  progress: { lessonId: string; positionSeconds: number; completed: boolean }[];
};
type SavedManuscript = {
  id: string;
  body: string;
  concern: ManuscriptInput["concern"];
  question: string;
  startsAt: string;
  courseId: string | null;
  minutes: number;
  sentAt: number;
  status: ManuscriptView["status"];
};
type Saved = {
  learning: Record<string, Learning>;
  orders: OrderView[];
  purchases: PurchaseView[];
  reviews: ReviewView[];
  questions: QuestionView[];
  manuscripts: SavedManuscript[];
  /** 지운 견본 원고 */
  erased: string[];
};
const KEY = "fair-copy:1";
const empty: Saved = {
  learning: {},
  orders: [],
  purchases: [],
  reviews: [],
  questions: [],
  manuscripts: [],
  erased: [],
};
/** 이 브라우저에 남긴 신청·진도. 서버는 볼 수 없어 빈 기록으로 답한다(화면은 `VisitorOnly` 와 상세의 재조회로 맞춘다). */
export const load = (): Saved => ({ ...empty, ...read(KEY, empty) });
export const update = (patch: Partial<Saved>) =>
  write(KEY, { ...load(), ...patch });

export const dateLabel = (time = Date.now()) =>
  new Date(time).toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
  });
export function findCourse(id: string) {
  const course = sampleData.courses.find((entry) => entry.id === id);
  if (!course) throw new Error("과정을 찾을 수 없어요.");
  return course;
}
const certificateId = (courseId: string) => `certificate-${courseId}`;

/** 강의실을 연다. 이미 듣고 있으면 진도를 그대로 둔다. */
export function enroll(courseIds: string[]) {
  const { learning } = load();
  const opened = courseIds
    .filter((id) => !learning[id])
    .map((id): [string, Learning] => [
      findCourse(id).id,
      { startedAt: Date.now(), lastLessonId: null, completedAt: null, progress: [] },
    ]);
  update({ learning: { ...learning, ...Object.fromEntries(opened) } });
}

export function presentEnrollment(courseId: string): EnrollmentView | null {
  const entry = load().learning[courseId];
  if (!entry) return null;
  const course = courseSummary(findCourse(courseId));
  const completed = entry.progress.filter((item) => item.completed).length;
  return {
    id: `enrollment-${courseId}`,
    courseId,
    courseTitle: course.title,
    courseSlug: course.slug,
    thumbnail: course.thumbnail,
    userId: visitor.id,
    userEmail: visitor.email,
    userName: visitor.name,
    orderId: null,
    source: "free",
    sourceLabel: "신청",
    status: "active",
    statusLabel: "수강 중",
    progressPercent: Math.round((completed / course.lessonCount) * 100),
    completedLessons: completed,
    lessonCount: course.lessonCount,
    lastLessonId: entry.lastLessonId,
    startedLabel: dateLabel(entry.startedAt),
    completedLabel: entry.completedAt ? dateLabel(entry.completedAt) : null,
    expiresLabel: null,
    certificateId: entry.completedAt ? certificateId(courseId) : null,
  };
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** 처음 온 사람도 돌아온 원고가 어떤 모습인지 볼 수 있게 한 장을 놓아 둔다. */
function returnedManuscript(): ManuscriptView | null {
  if (load().erased.includes("returned")) return null;
  const met = new Date(`${seoulDate(Date.now() - 6 * DAY)}T19:00:00+09:00`).getTime();
  return {
    id: "returned",
    body: returnedItem.body,
    concern: returnedItem.concern,
    concernLabel: concernLabel(returnedItem.concern),
    question: returnedItem.question,
    startsAt: new Date(met).toISOString(),
    startsLabel: slotLabel(met),
    minutes: 20,
    courseTitle: null,
    status: "returned",
    statusLabel: "교정 사례",
    marks: draftMarks(returnedItem.body, returnedItem.marks),
    letter: returnedItem.letter,
    sentLabel: dayLabel(seoulDate(met - 3 * DAY)),
    returnedLabel: dayLabel(seoulDate(met)),
    deleteLabel: deleteLabel(met),
    canCancel: false,
    writer: visitor.name,
  };
}
function presentManuscript(item: SavedManuscript): ManuscriptView {
  const startsAt = Date.parse(item.startsAt);
  return {
    id: item.id,
    body: item.body,
    concern: item.concern,
    concernLabel: concernLabel(item.concern),
    question: item.question,
    startsAt: item.startsAt,
    startsLabel: slotLabel(startsAt),
    minutes: item.minutes,
    courseTitle: item.courseId ? findCourse(item.courseId).title : null,
    status: item.status,
    statusLabel: item.status === "sent" ? "예약 체험" : item.status === "canceled" ? "예약 체험 취소" : manuscriptStatus[item.status],
    marks: [],
    letter: "",
    sentLabel: dayLabel(seoulDate(item.sentAt)),
    returnedLabel: null,
    deleteLabel: deleteLabel(startsAt),
    canCancel: item.status === "sent" && startsAt > Date.now(),
    writer: visitor.name,
  };
}
export function presentManuscripts(): ManuscriptView[] {
  const returned = returnedManuscript();
  return [...load().manuscripts.map(presentManuscript), ...(returned ? [returned] : [])];
}

/** 다른 사람이 잡은 시간. 날마다 한두 자리를 채워 실제 달력처럼 보이게 한다. */
function otherBookings() {
  const all = openDays(sampleData.hours, new Set()).flatMap((day) => day.times.map((time) => ({ day: day.day, ...time })));
  return all.filter((time) => (time.day * 5 + Number(time.label.slice(0, 2))) % 4 === 0).map((time) => time.startsAt);
}
export function presentSlots() {
  const mine = load().manuscripts.filter((item) => item.status !== "canceled").map((item) => item.startsAt);
  return openDays(sampleData.hours, new Set([...otherBookings(), ...mine]));
}
export function presentAllowance(): AllowanceView {
  const { learning, manuscripts } = load();
  const enrolled = Object.keys(learning).flatMap((id) => {
    const course = findCourse(id);
    return course.sessions ? { courseId: id, title: course.title, sessions: course.sessions, minutes: course.sessionMinutes } : [];
  });
  return allowanceOf(
    enrolled,
    manuscripts.filter((item) => item.status !== "canceled").map((item) => item.courseId),
  );
}
export function sendManuscript(input: ManuscriptInput) {
  const { manuscripts } = load();
  const allowance = presentAllowance();
  if (allowance.source === "none") throw new Error("남은 횟수가 없습니다. 추가 첨삭은 코칭 과정을 신청한 후 이용할 수 있습니다.");
  if (manuscripts.filter((item) => item.status === "sent" && Date.parse(item.startsAt) > Date.now()).length >= WAITING_LIMIT)
    throw new Error("예약 체험은 한 번에 두 건까지 가능합니다. 예약을 취소하거나 선택한 시간이 지난 뒤 다시 시도해 주세요.");
  if (!isOpen(presentSlots(), input.startsAt)) throw new Error("이미 찬 시간이에요. 다른 시간을 골라 주세요.");
  const now = Date.now();
  const id = `sent-${now}`;
  update({
    manuscripts: [
      {
        id,
        body: input.body,
        concern: input.concern,
        question: input.question,
        startsAt: new Date(input.startsAt).toISOString(),
        courseId: allowance.courseId,
        minutes: allowance.minutes,
        sentAt: now,
        status: "sent" as const,
      },
      ...manuscripts,
    ].slice(0, 40),
  });
  return id;
}
export const cancelManuscript = (id: string) =>
  update({
    manuscripts: load().manuscripts.map((item) => (item.id === id ? { ...item, status: "canceled" } : item)),
  });
export const eraseManuscript = (id: string) =>
  id === "returned"
    ? update({ erased: ["returned"] })
    : update({ manuscripts: load().manuscripts.filter((item) => item.id !== id) });

export function presentCertificates(): CertificateView[] {
  return Object.entries(load().learning).flatMap(([courseId, entry]) => {
    if (!entry.completedAt) return [];
    const course = findCourse(courseId);
    return {
      id: certificateId(courseId),
      number: `FC-${String(entry.completedAt).slice(-6)}`,
      enrollmentId: `enrollment-${courseId}`,
      courseId,
      courseTitle: course.title,
      instructorName: course.instructorName,
      userName: visitor.name,
      userEmail: visitor.email,
      totalDurationLabel: course.totalDurationLabel,
      issuedLabel: dateLabel(entry.completedAt),
      issuedAt: new Date(entry.completedAt).toISOString(),
    };
  });
}
