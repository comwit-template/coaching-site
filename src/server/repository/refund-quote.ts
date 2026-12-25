import "server-only";
import { and, eq, gt, gte, inArray, isNull, min, or } from "drizzle-orm";
import {
  courses,
  downloadLogs,
  enrollments,
  lessonProgress,
  lessons,
  productCourses,
  productFiles,
  purchases,
  orders,
  payments,
} from "@/server/db/schema";
import { calculateRefund, type RefundPart, type RefundQuote } from "@/lib/course";
import { countUsed } from "./manuscripts";
import { ensure, platformSettings, type Executor } from "./support";

type Order = typeof orders.$inferSelect;
type Payment = typeof payments.$inferSelect;

/**
 * 주문 하나를 지금 환불하면 얼마인지 셈한다. 읽기만 하므로 `atomic()` 안에서도 부른다.
 *
 * - 들은 레슨: 이 결제 뒤에 재생했거나 끝낸 레슨. 환불받고 다시 산 강의의 예전 기록은 세지 않는다.
 * - 코칭 과정: 레슨 대신 횟수로 센다. 이 결제 뒤에 보내고 취소하지 않은 원고가 쓴 횟수다.
 * - 전체 레슨: 결제한 뒤에 지운 레슨도 센다. 운영자가 레슨을 지워도 환불 금액이 줄지 않는다.
 */
export async function quoteRefund(
  db: Executor,
  order: Order,
  payment: Payment,
  requestedAt: Date = new Date(),
): Promise<RefundQuote> {
  ensure(payment.approvedAt, "환불 가능한 결제가 없습니다.");
  const paidAt = payment.approvedAt;
  return calculateRefund({
    paid: payment.amount,
    refunded: payment.refundedAmount,
    paidAt,
    requestedAt,
    parts: await findParts(db, order, paidAt),
    policy: platformSettings().refund,
  });
}

async function findParts(
  db: Executor,
  order: Order,
  paidAt: Date,
): Promise<RefundPart[]> {
  const opened = await db
    .select({
      id: enrollments.id,
      courseId: enrollments.courseId,
      expiresAt: enrollments.expiresAt,
    })
    .from(enrollments)
    .where(eq(enrollments.orderId, order.id));
  const bundled = order.productId
    ? await db
        .select({ courseId: productCourses.courseId })
        .from(productCourses)
        .where(eq(productCourses.productId, order.productId))
    : [];
  // 묶음 구성이 나중에 바뀌어도 이 주문으로 연 강의는 빠지지 않는다.
  const courseIds = [
    ...new Set([
      ...(order.courseId ? [order.courseId] : []),
      ...opened.map((row) => row.courseId),
      ...bundled.map((row) => row.courseId),
    ]),
  ];
  if (!courseIds.length)
    return order.productId ? [await findFiles(db, order, paidAt)] : [];

  const [courseRows, lessonRows, watched] = await Promise.all([
    db
      .select({ id: courses.id, title: courses.title, price: courses.price, sessions: courses.sessions })
      .from(courses)
      .where(inArray(courses.id, courseIds)),
    db
      .select({ id: lessons.id, courseId: lessons.courseId })
      .from(lessons)
      .where(
        and(
          inArray(lessons.courseId, courseIds),
          or(isNull(lessons.deletedAt), gt(lessons.deletedAt, paidAt)),
        ),
      ),
    opened.length
      ? db
          .select({ lessonId: lessonProgress.lessonId })
          .from(lessonProgress)
          .where(
            and(
              inArray(
                lessonProgress.enrollmentId,
                opened.map((row) => row.id),
              ),
              gte(lessonProgress.updatedAt, paidAt),
              or(
                eq(lessonProgress.completed, true),
                gt(lessonProgress.positionSeconds, 0),
              ),
            ),
          )
      : [],
  ]);
  const watchedIds = new Set(watched.map((row) => row.lessonId));
  // 이 주문으로 연 과정만 센다. 따로 산 과정의 원고는 그 주문에서 뺀다.
  const sent = new Map(
    await Promise.all(
      courseRows
        .filter(
          (row) =>
            row.sessions > 0 &&
            (row.id === order.courseId || opened.some((entry) => entry.courseId === row.id)),
        )
        .map(async (row) => {
          const until = await findNextPaidAt(db, order.customerId, row.id, paidAt);
          return [row.id, await countUsed(db, order.customerId, row.id, paidAt, until)] as const;
        }),
    ),
  );
  return courseIds.map((courseId): RefundPart => {
    const course = courseRows.find((row) => row.id === courseId);
    const own = lessonRows.filter((row) => row.courseId === courseId);
    const endsAt = opened.find((row) => row.courseId === courseId)?.expiresAt ?? null;
    if (course?.sessions)
      return {
        title: course.title,
        unit: "번",
        total: course.sessions,
        used: sent.get(courseId) ?? 0,
        weight: course.price,
        endsAt,
      };
    return {
      title: course?.title ?? order.itemTitle,
      unit: "레슨",
      total: own.length,
      used: own.filter((row) => watchedIds.has(row.id)).length,
      weight: course?.price ?? 0,
      endsAt,
    };
  });
}

/** 같은 과정을 다시 산 때. 그 뒤에 보낸 원고는 새 주문의 것이다. */
async function findNextPaidAt(
  db: Executor,
  customerId: string,
  courseId: string,
  paidAt: Date,
): Promise<Date | null> {
  const [row] = await db
    .select({ value: min(payments.approvedAt) })
    .from(orders)
    .innerJoin(payments, eq(payments.orderId, orders.id))
    .where(
      and(
        eq(orders.customerId, customerId),
        eq(orders.courseId, courseId),
        gt(payments.approvedAt, paidAt),
      ),
    );
  return row?.value ?? null;
}

/** 파일 상품. 결제 뒤에 내려받은 파일을 쓴 것으로 본다. */
async function findFiles(
  db: Executor,
  order: Order,
  paidAt: Date,
): Promise<RefundPart> {
  const [files, downloads] = await Promise.all([
    db
      .select({ id: productFiles.id })
      .from(productFiles)
      .where(
        and(
          eq(productFiles.productId, order.productId!),
          inArray(productFiles.status, ["ready", "deleted"]),
          or(isNull(productFiles.deletedAt), gt(productFiles.deletedAt, paidAt)),
        ),
      ),
    db
      .selectDistinct({ fileId: downloadLogs.fileId })
      .from(downloadLogs)
      .innerJoin(purchases, eq(purchases.id, downloadLogs.purchaseId))
      .where(
        and(
          eq(purchases.orderId, order.id),
          gte(downloadLogs.createdAt, paidAt),
        ),
      ),
  ]);
  const taken = new Set(downloads.map((row) => row.fileId));
  return {
    title: order.itemTitle,
    unit: "파일",
    total: files.length,
    used: files.filter((row) => taken.has(row.id)).length,
    weight: 1,
    endsAt: null,
  };
}
