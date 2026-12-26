import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bannerSchema, courseSchema, proofSchema, type ManuscriptInput } from "@/lib/course";
import { readProof, toCells } from "@/lib/manuscript/proof";
import {
  sampleCatalog,
  sampleCheckout,
  sampleCommunity,
  sampleData,
  sampleEnrollments,
  sampleOrders,
  sampleManuscripts,
  samplePurchases,
} from "@/lib/sample-course";
import { write } from "@/lib/sample-course/browser";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { courses, categories, instructors, products, banners } = sampleData;
const lecture = courses.find((course) => course.sessions === 0)!;
const coaching = courses.find((course) => course.sessions > 0)!;
const page = { page: 1, limit: 50 };
const everything = { search: "", category: "", level: "", kind: "", sort: "latest" } as const;

it("links every course, bundle and banner to something that exists", () => {
  for (const course of courses) {
    expect(categories.map((c) => c.id)).toContain(course.categoryId);
    expect(instructors.map((i) => i.id)).toContain(course.instructorId);
    // 횟수로 만나는 코칭이거나 레슨이 있는 강의다.
    expect(course.lessonCount + course.sessions).toBeGreaterThan(0);
  }
  for (const product of products)
    expect(product.courses).toHaveLength(product.courseCount);
  const links = ["/courses", ...courses.map((c) => "/courses/" + c.id)];
  for (const banner of banners) expect(links).toContain(banner.linkUrl);
  expect(new Set(courses.map((c) => c.slug)).size).toBe(courses.length);
});

it("has every picture file and stays inside the limits of the admin forms", () => {
  for (const { file } of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const stored = (value: unknown) =>
    JSON.parse(
      JSON.stringify(value).replaceAll('"/sample/', '"https://assets.invalid/'),
    );
  for (const course of courses)
    expect(
      courseSchema.safeParse({
        ...stored(course),
        id: undefined,
        categoryId: null,
        instructorId: null,
        sections: course.sections.map((section) => ({
          title: section.title,
          lessons: section.lessons.map(({ id: _id, ...lesson }) => lesson),
        })),
      }).error,
    ).toBeUndefined();
  for (const banner of banners)
    expect(
      bannerSchema.safeParse({ ...stored(banner), id: undefined }).error,
    ).toBeUndefined();
});

it("lists by category and keeps unopened lessons closed until enrolment", async () => {
  const first = lecture;
  expect(
    (
      await sampleCatalog.findAll(
        { ...everything, category: first.categoryId! },
        page,
      )
    ).items.map((course) => course.id),
  ).toEqual(
    courses.filter((c) => c.categoryId === first.categoryId).map((c) => c.id),
  );
  const closed = (await sampleCatalog.find(first.id))!;
  expect(closed.enrollment).toBeNull();
  expect(
    closed.sections
      .flatMap((section) => section.lessons)
      .filter((lesson) => !lesson.isPreview)
      .every((lesson) => lesson.content === ""),
  ).toBe(true);
  expect(await sampleCatalog.find("없는 강의")).toBeNull();
  await expect(sampleEnrollments.player(first.id)).rejects.toThrow("수강 신청");
});

// 묶음 상품은 없어도 된다.
it.skipIf(!products.length)("opens every course of a bundle", async () => {
  const [bundle] = products;
  await sampleCheckout.prepare({
    itemType: "product",
    itemId: bundle.id,
    couponCode: null,
    requestKey: "sample-request",
    contact: null,
  });
  expect(
    (await sampleEnrollments.findAll(page)).items.map((e) => e.courseId).sort(),
  ).toEqual(bundle.courses.map((course) => course.id).sort());
  expect((await samplePurchases.findAll(page)).items).toMatchObject([
    { productId: bundle.id },
  ]);
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "enrols without payment, keeps progress and issues a certificate when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    const course = lecture;
    const input = { itemType: "course", itemId: course.id } as const;
    const prepared = await sampleCheckout.prepare({
      ...input,
      couponCode: null,
      requestKey: "sample-request",
      contact: null,
    });
    // 결제창을 여는 길이 없어야 한다.
    expect(prepared).toMatchObject({
      free: true,
      continueUrl: "/learn/" + course.id,
    });
    expect((await sampleOrders.findAll(page)).items).toMatchObject([
      { itemTitle: course.title, paymentLabel: "결제 없음" },
    ]);
    expect(
      (await sampleCheckout.quote({ ...input, couponCode: null }))
        .alreadyEnrolled,
    ).toBe(true);

    const lessons = (await sampleEnrollments.player(course.id)).sections.flatMap(
      (section) => section.lessons,
    );
    expect(lessons.every((lesson) => lesson.content !== "")).toBe(true);
    let result = await sampleEnrollments.saveProgress({
      lessonId: lessons[0].id,
      positionSeconds: 5,
      completed: false,
    });
    expect(result).toMatchObject({ completed: false, completedLessons: 0 });
    for (const lesson of lessons)
      result = await sampleEnrollments.saveProgress({
        lessonId: lesson.id,
        positionSeconds: 0,
        completed: true,
      });
    expect(result).toMatchObject({ progressPercent: 100 });
    expect(await sampleEnrollments.certificate(result.certificateId!)).toMatchObject(
      { courseTitle: course.title },
    );

    await sampleCommunity.writeReview({
      courseId: course.id,
      rating: 4,
      content: "차근차근 따라 하기 좋았어요.",
    });
    expect((await sampleCatalog.find(course.id))!.ratingLabel).toBe("4.0");
  },
);

it("shows every sample manuscript with marks that land on the words they name", () => {
  for (const place of ["hero", "hero-phone", "sample"] as const)
    expect(sampleData.proofs.some((proof) => proof.place === place), place).toBe(true);
  for (const { id: _id, ...proof } of sampleData.proofs) {
    expect(proofSchema.safeParse(proof).error, proof.title).toBeUndefined();
    const { clean, cleanLength, cells } = readProof(proof.body, proof.marks);
    expect(cleanLength).toBeLessThan(cells.length);
    expect(clean).not.toMatch(/ {2}|^ | [.,?]/);
  }
  const phone = sampleData.proofs.find((proof) => proof.place === "hero-phone")!;
  expect(toCells(phone.body).length).toBeLessThanOrEqual(120);
});

describe.each([false, true])("sending one paragraph when storage is blocked: %s", (blocked) => {
  beforeEach(() => {
    browser(blocked);
    // 저장이 막히면 탭의 기억에 남으므로 테스트마다 비운다.
    write("fair-copy:1", {});
  });
  const send = async (patch: Partial<ManuscriptInput> = {}) => {
    const [slot] = (await sampleManuscripts.slots()).flatMap((day) => day.times).filter((time) => time.open);
    return sampleManuscripts.send({ body: "이번 분기 제안서의 첫 문단입니다.", concern: "long", question: "", startsAt: slot.startsAt, agreed: true, ...patch });
  };
  it("keeps the first paragraph, takes its time and gives both back when canceled", async () => {
    const id = await send();
    const sent = (await sampleManuscripts.find(id))!;
    expect(sent).toMatchObject({ status: "sent", statusLabel: "예약 체험", canCancel: true, courseTitle: null });
    expect((await sampleManuscripts.findAll())[0].id).toBe(id);
    const taken = (await sampleManuscripts.slots()).flatMap((day) => day.times).find((time) => time.startsAt === sent.startsAt);
    expect(taken?.open).toBe(false);
    expect((await sampleManuscripts.allowance()).source).toBe("none");
    await expect(send()).rejects.toThrow("남은 횟수");
    await sampleManuscripts.cancel(id);
    expect((await sampleManuscripts.find(id))?.statusLabel).toBe("예약 체험 취소");
    expect((await sampleManuscripts.allowance()).source).toBe("first");
    await expect(send({ startsAt: sent.startsAt })).resolves.toBeTruthy();
  });
  it("spends a coaching program one time at a time and refuses a taken time", async () => {
    const first = await send();
    const prepared = await sampleCheckout.prepare({ itemType: "course", itemId: coaching.id, couponCode: null, requestKey: "sample-request", contact: null });
    expect(prepared.continueUrl).toBe("/send");
    expect(await sampleManuscripts.allowance()).toMatchObject({ source: "course", left: coaching.sessions, minutes: coaching.sessionMinutes });
    await expect(send({ startsAt: (await sampleManuscripts.find(first))!.startsAt })).rejects.toThrow("찬 시간");
    await send();
    expect(await sampleManuscripts.allowance()).toMatchObject({ left: coaching.sessions - 1 });
    await expect(send()).rejects.toThrow("두 건까지");
  });
  it("shows one returned manuscript that can be erased", async () => {
    const [returned] = (await sampleManuscripts.findAll()).filter((item) => item.status === "returned");
    expect(returned.marks.length).toBeGreaterThan(0);
    await sampleManuscripts.erase(returned.id);
    expect(await sampleManuscripts.find(returned.id)).toBeNull();
  });
  it("refuses text over 200 cells, too little text and missing consent", async () => {
    await expect(send({ body: "가".repeat(201) })).rejects.toThrow("200자");
    await expect(send({ body: "가나다 라마바 사아자" })).rejects.toThrow("공백을 제외하고 10자 이상");
    await expect(send({ body: "가나다 라마바 사아자차" })).resolves.toBeTruthy();
    await expect(send({ agreed: false as unknown as true })).rejects.toThrow("동의");
  });
});

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
