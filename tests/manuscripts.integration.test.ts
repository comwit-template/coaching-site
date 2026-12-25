import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { v7 as uuid } from "uuid";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import type { ManuscriptInput } from "@/lib/course";

const context = vi.hoisted(() => ({ db: null as Database | null }));
const toss = vi.hoisted(() => ({ find: vi.fn(), cancel: vi.fn() }));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: { ORDER_EXPIRY_MINUTES: "30", REFUND_WINDOW_DAYS: "7", REFUND_FULL_PROGRESS: "0", PAYMENT_MODE: "test", PLATFORM_NAME: "Fair Copy" },
}));
vi.mock("@/server/storage", () => ({}));
// 결제 회사로 나가는 길을 막는다.
vi.mock("@/server/payments", () => ({ toss, TossError: class TossError extends Error {} }));
import { catalogRepository, enrollmentRepository, manuscriptRepository, orderRepository, paymentRepository } from "@/server/repository";
import { presentManuscript } from "@/server/course/presenters";

let dir: string;
let client: Client;
const [me, other] = [uuid(), uuid()];
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "manuscript-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  await migrate(context.db, { migrationsFolder: "./migrations" });
  for (const id of [me, other])
    await context.db.insert(schema.appAuthUser).values({ id, name: "수강생", email: `${id}@example.test`, emailVerified: true, createdAt: new Date(), updatedAt: new Date() });
  await manuscriptRepository.saveHours({ weekly: Array.from({ length: 7 }, () => ["20:00", "19:00", "19:00"]), daysOff: [] }, "owner");
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
  vi.clearAllMocks();
});
const open = async () => (await manuscriptRepository.findSlots()).flatMap((day) => day.times).filter((time) => time.open);
const letter = async (patch: Partial<ManuscriptInput> = {}): Promise<ManuscriptInput> => ({
  body: "이번 분기 제안서의 첫 문단입니다.",
  concern: "long",
  question: "",
  startsAt: (await open())[0].startsAt,
  agreed: true,
  ...patch,
});
const program = (sessions = 2) =>
  catalogRepository.save(
    { title: "두 번 고치기", slug: "two", sessions, sessionMinutes: 40, categoryId: null, instructorId: null, summary: "", description: "", thumbnail: null, level: "beginner", price: 100000, discountPrice: null, discountEndsAt: null, status: "published", sections: [] },
    "owner",
  );
const enroll = (courseId: string) => enrollmentRepository.grant({ courseId, email: `${me}@example.test`, expiresAt: null }, "owner");

it("publishes a coaching program without lessons and lists it apart from lectures", async () => {
  await program();
  const filter = { search: "", category: "", level: "", sort: "latest" } as const;
  const page = { page: 1, limit: 10 };
  expect((await catalogRepository.findPublic({ ...filter, kind: "coaching" }, page)).items).toHaveLength(1);
  expect((await catalogRepository.findPublic({ ...filter, kind: "lecture" }, page)).items).toHaveLength(0);
});

it("gives one time to one person even when two people send at once", async () => {
  const input = await letter();
  const results = await Promise.allSettled([manuscriptRepository.send(me, input), manuscriptRepository.send(other, input)]);
  expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
  expect((await open()).some((time) => time.startsAt === input.startsAt)).toBe(false);
  // 원고는 보낸 사람만 읽는다.
  const [mine, theirs] = [await manuscriptRepository.findByUser(me), await manuscriptRepository.findByUser(other)];
  expect(mine.length + theirs.length).toBe(1);
  const [row] = [...mine, ...theirs];
  expect(await manuscriptRepository.findOne(row.id, row.userId === me ? other : me)).toBeNull();
});

it("lets the first paragraph through once, then counts the program", async () => {
  await manuscriptRepository.send(me, await letter());
  await expect(manuscriptRepository.send(me, await letter())).rejects.toThrow("남은 횟수");
  const courseId = await program();
  await enroll(courseId);
  const id = await manuscriptRepository.send(me, await letter());
  expect(await manuscriptRepository.findAllowance(me)).toMatchObject({ source: "course", left: 1 });
  await expect(manuscriptRepository.send(me, await letter())).rejects.toThrow("돌려받은 다음");
  await expect(manuscriptRepository.cancel(id, other)).rejects.toThrow("찾을 수 없습니다");
  await manuscriptRepository.cancel(id, me);
  expect(await manuscriptRepository.findAllowance(me)).toMatchObject({ left: 2 });
});

it("returns marks that fit the text and refuses the ones that do not", async () => {
  const id = await manuscriptRepository.send(me, await letter());
  const cut = { id: "a", kind: "cut", from: 0, to: 3, reason: "앞 문장에 있어요" } as const;
  await expect(manuscriptRepository.giveBack({ id, marks: [{ ...cut, to: 400 }], letter: "" }, "coach")).rejects.toThrow("밖에");
  await manuscriptRepository.giveBack({ id, marks: [cut], letter: "좋아졌어요" }, "coach");
  const view = presentManuscript((await manuscriptRepository.findOne(id, me))!);
  expect(view).toMatchObject({ status: "returned", marks: [cut], letter: "좋아졌어요", canCancel: false });
  await expect(manuscriptRepository.cancel(id, me)).rejects.toThrow("취소할 수 없어요");
  // 지워도 쓴 횟수는 남는다.
  await manuscriptRepository.erase(id, me);
  expect(await manuscriptRepository.findOne(id, me)).toBeNull();
  expect((await manuscriptRepository.findAllowance(me)).source).toBe("none");
});

it("empties the text once its keeping time is over", async () => {
  const id = await manuscriptRepository.send(me, await letter());
  expect(await manuscriptRepository.purge()).toBe(0);
  expect(await manuscriptRepository.purge(new Date(Date.now() + 200 * 24 * 60 * 60 * 1000))).toBe(1);
  const [row] = await context.db!.select().from(schema.manuscripts).where(eq(schema.manuscripts.id, id));
  expect([row.body, row.marks, row.question]).toEqual(["", "[]", ""]);
});

it("refunds only the times that were not used and closes the program", async () => {
  const courseId = await program(4);
  const order = await orderRepository.create(
    { itemType: "course", itemId: courseId, couponCode: null, requestKey: "request-key", contact: null },
    { id: me, email: `${me}@example.test`, name: "수강생" } as never,
  );
  const [payment] = await context.db!.select().from(schema.payments).where(eq(schema.payments.orderId, order.id));
  await context.db!.update(schema.payments).set({ paymentKey: "key" }).where(eq(schema.payments.id, payment.id));
  const remote = { paymentKey: "key", orderId: payment.providerOrderId, totalAmount: 100000, balanceAmount: 100000, status: "DONE", cancels: [] as unknown[] };
  await paymentRepository.applyProvider(payment.id, remote as never);
  await manuscriptRepository.send(me, await letter());
  await manuscriptRepository.send(me, await letter());
  expect(await orderRepository.findById(order.id, me)).toMatchObject({ canRequestRefund: true, refundQuote: { amount: 75000 } });

  toss.find.mockResolvedValue(remote);
  toss.cancel.mockImplementation(async (_key: string, amount: number, reason: string) => ({
    ...remote,
    status: "PARTIAL_CANCELED",
    balanceAmount: 100000 - amount,
    cancels: [{ cancelReason: reason, cancelAmount: amount, cancelStatus: "DONE", transactionKey: "t" }],
  }));
  await paymentRepository.requestRefund({ orderId: order.id, requestKey: "refund-key", reason: "그만둘게요", amount: null }, "owner");
  expect(toss.cancel.mock.calls[0][1]).toBe(75000);
  expect(await enrollmentRepository.findActive(courseId, me)).toBeNull();
  // 뒤늦게 온 결제 회사의 알림이 정리한 결제를 되돌리지 않는다.
  await paymentRepository.applyProvider(payment.id, await toss.cancel.mock.results[0].value);
  const [after] = await context.db!.select().from(schema.payments).where(eq(schema.payments.id, payment.id));
  expect(after).toMatchObject({ status: "done", refundedAmount: 75000 });
  expect(await orderRepository.findById(order.id, me)).toMatchObject({ status: "refunded", paymentStatus: "partially_refunded" });
});
