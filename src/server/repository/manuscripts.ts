import "server-only";
import { and, asc, count, desc, eq, gte, isNull, like, lt, ne, or } from "drizzle-orm";
import type { CoachHoursInput, CoachHoursView, ListFilter, ManuscriptInput, ReturnInput } from "@/lib/course";
import { KEEP_DAYS, WAITING_LIMIT, allowanceOf, isOpen, openDays } from "@/lib/manuscript/desk";
import { checkMarks, toCells } from "@/lib/manuscript/proof";
import { getDb, type Database } from "@/server/db";
import { appAuthUser, coachHours, courses, enrollments, manuscripts, payments } from "@/server/db/schema";
import { atomic } from "./atomic";
import { uuid } from "./id";
import { audit, ensure, offset, paginate, stamp, updated } from "./support";
import type { PageRequest } from "./types";

const DAY = 24 * 60 * 60 * 1000;
const HOURS_ID = "coach";
const select = {
  manuscript: manuscripts,
  courseTitle: courses.title,
  user: { name: appAuthUser.name, email: appAuthUser.email },
} as const;
type Row = {
  manuscript: typeof manuscripts.$inferSelect;
  courseTitle: string | null;
  user: { name: string | null; email: string };
};
const shape = ({ manuscript, courseTitle, user }: Row) => ({ ...manuscript, courseTitle, user });
const joined = (db: Database) =>
  db
    .select(select)
    .from(manuscripts)
    .innerJoin(appAuthUser, eq(appAuthUser.id, manuscripts.userId))
    .leftJoin(courses, eq(courses.id, manuscripts.courseId));

// ── 코치의 시간 ──────────────────────────────────────────────────
export async function findHours(tx?: Database): Promise<CoachHoursView> {
  const db = tx ?? (await getDb());
  const [row] = await db.select().from(coachHours).where(eq(coachHours.id, HOURS_ID));
  if (!row) return { weekly: Array.from({ length: 7 }, () => []), daysOff: [] };
  return { weekly: JSON.parse(row.weekly) as string[][], daysOff: JSON.parse(row.daysOff) as string[] };
}
export async function saveHours(input: CoachHoursInput, actorId: string) {
  await atomic(async (tx, add) => {
    const data = {
      weekly: JSON.stringify(input.weekly.map((times) => [...new Set(times)].toSorted())),
      daysOff: JSON.stringify([...new Set(input.daysOff)].toSorted()),
      ...updated(),
    };
    add(
      tx
        .insert(coachHours)
        .values({ id: HOURS_ID, ...stamp(), ...data })
        .onConflictDoUpdate({ target: coachHours.id, set: data }),
    );
    add(audit(tx, actorId, "coach.hours_saved", HOURS_ID));
  });
}
export async function findSlots(tx?: Database, now = Date.now()) {
  const db = tx ?? (await getDb());
  const [hours, taken] = await Promise.all([
    findHours(db),
    db
      .select({ startsAt: manuscripts.startsAt })
      .from(manuscripts)
      .where(and(ne(manuscripts.status, "canceled"), gte(manuscripts.startsAt, new Date(now)))),
  ]);
  return openDays(hours, new Set(taken.map((row) => row.startsAt.toISOString())), now);
}

// ── 보내기 ───────────────────────────────────────────────────────
export async function findAllowance(userId: string, tx?: Database) {
  const db = tx ?? (await getDb());
  const [enrolled, used] = await Promise.all([
    db
      .select({ courseId: courses.id, title: courses.title, sessions: courses.sessions, minutes: courses.sessionMinutes, paidAt: payments.approvedAt })
      .from(enrollments)
      .innerJoin(courses, eq(courses.id, enrollments.courseId))
      .leftJoin(payments, and(eq(payments.orderId, enrollments.orderId), eq(enrollments.source, "order")))
      .where(and(eq(enrollments.userId, userId), eq(enrollments.status, "active"), isNull(enrollments.deletedAt), gte(courses.sessions, 1)))
      .orderBy(asc(enrollments.createdAt)),
    db
      .select({ courseId: manuscripts.courseId, createdAt: manuscripts.createdAt })
      .from(manuscripts)
      .where(and(eq(manuscripts.userId, userId), ne(manuscripts.status, "canceled"))),
  ]);
  // 환불받고 다시 산 과정은 새로 결제한 뒤의 원고만 쓴 것으로 센다. 환불 계산과 같은 기준이다.
  const paidAt = new Map(enrolled.map((course) => [course.courseId, course.paidAt]));
  const counted = used.filter(({ courseId, createdAt }) => {
    const since = courseId ? paidAt.get(courseId) : null;
    return !since || createdAt >= since;
  });
  return allowanceOf(enrolled, counted.map((row) => row.courseId));
}
/** 과정 하나에서 `since` 부터 `until` 앞까지 몇 번을 썼는지. 환불할 때 센다. */
export async function countUsed(db: Database, userId: string, courseId: string, since: Date, until: Date | null) {
  const [row] = await db
    .select({ value: count() })
    .from(manuscripts)
    .where(and(eq(manuscripts.userId, userId), eq(manuscripts.courseId, courseId), ne(manuscripts.status, "canceled"), gte(manuscripts.createdAt, since), until ? lt(manuscripts.createdAt, until) : undefined));
  return row.value;
}
/** 횟수와 시간은 잠금(atomic) 안에서 다시 세므로 동시에 보내도 하나만 남는다. */
export async function send(userId: string, input: ManuscriptInput) {
  return atomic(async (tx, add) => {
    const allowance = await findAllowance(userId, tx);
    ensure(allowance.source !== "none", "남은 횟수가 없어요. 과정을 신청하면 이어서 보낼 수 있어요.", "NO_SESSION");
    const [waiting] = await tx
      .select({ value: count() })
      .from(manuscripts)
      .where(and(eq(manuscripts.userId, userId), eq(manuscripts.status, "sent")));
    ensure(waiting.value < WAITING_LIMIT, "보낸 원고를 먼저 돌려받은 다음에 보내 주세요.");
    ensure(isOpen(await findSlots(tx), input.startsAt), "방금 다른 분이 잡은 시간이에요. 다른 시간을 골라 주세요.", "SLOT_TAKEN");
    const startsAt = new Date(input.startsAt);
    const id = uuid();
    add(
      tx.insert(manuscripts).values({
        id,
        userId,
        courseId: allowance.courseId,
        body: input.body,
        concern: input.concern,
        question: input.question,
        startsAt,
        minutes: allowance.minutes,
        deleteOn: new Date(startsAt.getTime() + KEEP_DAYS * DAY),
        ...stamp(),
      }),
    );
    return id;
  });
}

export async function findByUser(userId: string) {
  const db = await getDb();
  const rows = await joined(db).where(and(eq(manuscripts.userId, userId), isNull(manuscripts.deletedAt))).orderBy(desc(manuscripts.createdAt)).limit(100);
  return rows.map(shape);
}
export async function findOne(id: string, userId?: string) {
  const db = await getDb();
  const [row] = await joined(db).where(and(eq(manuscripts.id, id), isNull(manuscripts.deletedAt), userId ? eq(manuscripts.userId, userId) : undefined));
  return row ? shape(row) : null;
}
/** 만나기 전이면 취소한다. 쓴 횟수와 잡은 시간이 돌아온다. */
export async function cancel(id: string, userId: string) {
  await atomic(async (tx, add) => {
    const [row] = await tx.select().from(manuscripts).where(and(eq(manuscripts.id, id), eq(manuscripts.userId, userId)));
    ensure(row, "원고를 찾을 수 없습니다.", "NOT_FOUND");
    ensure(row.status === "sent" && row.startsAt.getTime() > Date.now(), "이미 만난 원고는 취소할 수 없어요.");
    add(tx.update(manuscripts).set({ status: "canceled", ...updated() }).where(eq(manuscripts.id, id)));
  });
}
/** 돌려받은 원고와 취소한 원고를 바로 지운다. 횟수를 세는 줄은 남기고 글과 부호만 비운다. */
export async function erase(id: string, userId: string) {
  await atomic(async (tx, add) => {
    const [row] = await tx.select().from(manuscripts).where(and(eq(manuscripts.id, id), eq(manuscripts.userId, userId)));
    ensure(row, "원고를 찾을 수 없습니다.", "NOT_FOUND");
    ensure(row.status !== "sent", "코치가 읽고 있는 원고는 먼저 취소해 주세요.");
    add(tx.update(manuscripts).set({ body: "", question: "", marks: "[]", letter: "", deletedAt: new Date(), ...updated() }).where(eq(manuscripts.id, id)));
  });
}
/** 보관 기한이 지난 글을 비운다. 유지보수 경로가 부른다. */
export async function purge(now = new Date()) {
  const db = await getDb();
  const rows = await db
    .update(manuscripts)
    .set({ body: "", question: "", marks: "[]", letter: "", deletedAt: now, ...updated() })
    .where(and(lt(manuscripts.deleteOn, now), isNull(manuscripts.deletedAt)))
    .returning({ id: manuscripts.id });
  return rows.length;
}

// ── 코치의 책상 ──────────────────────────────────────────────────
export async function findAll(filter: ListFilter, pageable: PageRequest) {
  const db = await getDb();
  const where = and(
    isNull(manuscripts.deletedAt),
    filter.status ? eq(manuscripts.status, filter.status as "sent" | "returned" | "canceled") : ne(manuscripts.status, "canceled"),
    filter.search ? or(like(appAuthUser.name, `%${filter.search}%`), like(appAuthUser.email, `%${filter.search}%`)) : undefined,
  );
  const rows = await joined(db)
    .where(where)
    .orderBy(desc(manuscripts.status), asc(manuscripts.startsAt))
    .limit(pageable.limit)
    .offset(offset(pageable));
  const [total] = await db
    .select({ value: count() })
    .from(manuscripts)
    .innerJoin(appAuthUser, eq(appAuthUser.id, manuscripts.userId))
    .where(where);
  return paginate(rows.map(shape), total.value, pageable);
}
export async function giveBack(input: ReturnInput, actorId: string) {
  await atomic(async (tx, add) => {
    const [row] = await tx.select().from(manuscripts).where(and(eq(manuscripts.id, input.id), isNull(manuscripts.deletedAt)));
    ensure(row, "원고를 찾을 수 없습니다.", "NOT_FOUND");
    ensure(row.status !== "canceled", "취소한 원고입니다.");
    try {
      checkMarks(toCells(row.body).length, input.marks);
    } catch (error) {
      ensure(false, error instanceof Error ? error.message : "부호를 확인해 주세요.");
    }
    add(
      tx
        .update(manuscripts)
        .set({
          status: "returned",
          marks: JSON.stringify(input.marks),
          letter: input.letter,
          returnedAt: row.returnedAt ?? new Date(),
          ...updated(),
        })
        .where(eq(manuscripts.id, input.id)),
    );
    add(audit(tx, actorId, "manuscript.returned", input.id, { marks: input.marks.length }));
  });
}
