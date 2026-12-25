import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { appAuthUser } from "../plugin/auth/app-schema";
import { courses } from "./catalog-schema";
import { id, timestamps } from "./shared-schema";

// ── 원고 ─────────────────────────────────────────────────────────
/** 수강생이 보낸 한 문단과 잡은 시간. 코치가 돌려주면 `marks` 가 찬다. 글은 `delete_on` 이 지나면 지운다. */
export const manuscripts = sqliteTable(
  "manuscripts",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => appAuthUser.id),
    /** 횟수를 쓴 코칭 과정. 첫 한 문단은 비어 있다. */
    courseId: text("course_id").references(() => courses.id),
    body: text("body").notNull(),
    concern: text("concern", { enum: ["long", "awkward", "start"] }).notNull(),
    question: text("question").notNull().default(""),
    startsAt: integer("starts_at", { mode: "timestamp_ms" }).notNull(),
    minutes: integer("minutes").notNull(),
    status: text("status", { enum: ["sent", "returned", "canceled"] })
      .notNull()
      .default("sent"),
    /** 교정 부호 JSON (src/lib/manuscript/proof.ts 의 Mark[]) */
    marks: text("marks").notNull().default("[]"),
    letter: text("letter").notNull().default(""),
    returnedAt: integer("returned_at", { mode: "timestamp_ms" }),
    deleteOn: integer("delete_on", { mode: "timestamp_ms" }).notNull(),
    ...timestamps(),
  },
  (t) => [
    // 한 시각에는 한 사람만 만난다. 동시에 보내도 DB 가 하나만 받는다.
    uniqueIndex("manuscripts_slot_uq")
      .on(t.startsAt)
      .where(sql`${t.status} <> 'canceled'`),
    index("manuscripts_user_idx").on(t.userId, t.createdAt),
    index("manuscripts_desk_idx").on(t.status, t.startsAt),
    index("manuscripts_delete_idx").on(t.deleteOn),
    check("manuscripts_minutes_check", sql`${t.minutes} > 0`),
  ],
);

/** 고친 글 견본과 첫 화면의 원고. */
export const proofs = sqliteTable(
  "proofs",
  {
    id: id(),
    title: text("title").notNull(),
    kind: text("kind").notNull().default(""),
    body: text("body").notNull(),
    marks: text("marks").notNull().default("[]"),
    /** 첫 화면(20칸), 첫 화면 휴대폰(10칸), 견본 */
    place: text("place", { enum: ["hero", "hero-phone", "sample"] })
      .notNull()
      .default("sample"),
    position: integer("position").notNull().default(0),
    active: integer("active", { mode: "boolean" }).notNull().default(true),
    ...timestamps(),
  },
  (t) => [index("proofs_list_idx").on(t.deletedAt, t.place, t.position)],
);

/** 코치가 비는 시간. 한 줄만 쓴다. */
export const coachHours = sqliteTable("coach_hours", {
  id: id(),
  /** 요일마다 시작하는 시각 JSON */
  weekly: text("weekly").notNull(),
  daysOff: text("days_off").notNull().default("[]"),
  ...timestamps(),
});
