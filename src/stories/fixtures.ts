import {
  formatDuration,
  formatMoney,
  formatOrderNumber,
  formatRating,
  calculateRefund,
  refundPolicy,
  refundPolicyLines,
  refundView,
  type RefundUnit,
} from "@/lib/course";
import { kstCompactDateTime } from "@/lib/kst";
import { sampleData } from "@/lib/sample-course";
import { allowanceOf } from "@/lib/manuscript/desk";
import { draftMarks } from "@/lib/manuscript/proof";
import { returnedItem } from "@/lib/sample-course/proofs";
import type { ImageAsset } from "@/lib/image";
import type {
  BannerView,
  CategoryView,
  CertificateView,
  CheckoutView,
  CouponView,
  CourseSummary,
  CourseView,
  DashboardView,
  EnrollmentView,
  InstructorView,
  LeadView,
  LessonView,
  NoticeView,
  OrderView,
  PaymentView,
  PlayerView,
  AllowanceView,
  CoachHoursView,
  ManuscriptView,
  ProofView,
  SlotDayView,
  ProductFileView,
  ProductView,
  PurchaseView,
  QuestionView,
  QuoteView,
  RefundRequestView,
  ReviewView,
  SectionView,
  SettingsView,
  StudentView,
} from "@/lib/course";
import type { ListQuery } from "@/services/admin/_components/course";

// ── 공통 ─────────────────────────────────────────────────────────
const at = (iso: string) => kstCompactDateTime(new Date(iso));
export const thumbnail: ImageAsset = {
  url: "/sample/hand-first.webp",
  width: 1200,
  height: 1200,
};

export const category: CategoryView = {
  id: "0195aa00-2222-7222-8222-222222222222",
  name: "짧은 강의",
  slug: "lectures",
};
export const instructor: InstructorView = {
  id: "0195aa00-2323-7222-8222-222222222223",
  name: "문지안",
  title: "편집자 출신 글 코치",
  bio: "직장에서 쓰는 글을 한 문단씩 함께 고칩니다.",
  image: null,
  courseCount: 3,
};

// ── 강의·커리큘럼 ─────────────────────────────────────────────────
const sectionIds = [
  "0195aa00-1a01-7111-8111-111111111101",
  "0195aa00-1a02-7111-8111-111111111102",
];
const lessonIds = [
  "0195aa00-1b01-7111-8111-111111111201",
  "0195aa00-1b02-7111-8111-111111111202",
  "0195aa00-1b03-7111-8111-111111111203",
  "0195aa00-1b04-7111-8111-111111111204",
];
const previewVideo = {
  provider: "youtube" as const,
  url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  embedId: "dQw4w9WgXcQ",
};
const lesson = (
  index: number,
  sectionId: string,
  title: string,
  durationSeconds: number,
  options: Partial<LessonView> = {},
): LessonView => ({
  id: lessonIds[index],
  sectionId,
  title,
  position: index,
  video: null,
  hasVideo: true,
  durationSeconds,
  durationLabel: formatDuration(durationSeconds),
  isPreview: false,
  content: "",
  ...options,
});
/** 강의실·관리자가 보는 전체 커리큘럼(영상·자료 포함). */
export const fullSections: SectionView[] = [
  {
    id: sectionIds[0],
    title: "지워 보기",
    position: 0,
    durationSeconds: 1200,
    durationLabel: formatDuration(1200),
    lessons: [
      lesson(0, sectionIds[0], "둘째 문장부터 읽기", 480, {
        video: previewVideo,
        isPreview: true,
        content: "첫 문장을 손으로 가리고 읽습니다.",
      }),
      lesson(1, sectionIds[0], "지우면 안 되는 첫 문장", 720, {
        video: {
          provider: "url",
          url: "https://media.example.test/course/02-structure.mp4",
          embedId: null,
        },
        content: "처음 연락하는 사람에게는 이름이 먼저입니다.",
      }),
    ],
  },
  {
    id: sectionIds[1],
    title: "다시 시작하기",
    position: 1,
    durationSeconds: 2100,
    durationLabel: formatDuration(2100),
    lessons: [
      lesson(2, sectionIds[1], "결론을 위로 올리기", 900, {
        video: {
          provider: "youtube",
          url: "https://youtu.be/ysz5S6PUM-U",
          embedId: "ysz5S6PUM-U",
        },
        content: "마지막 문장을 맨 위로 옮깁니다.",
      }),
      lesson(3, sectionIds[1], "남은 문장 줄이기", 1200, {
        video: {
          provider: "youtube",
          url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
          embedId: "jNQXAC9IVRw",
        },
        content: "할 일이 없는 문장부터 지웁니다.",
      }),
    ],
  },
];
/** 공개 상세: 미리보기 레슨만 영상·자료를 노출한다. */
export const publicSections: SectionView[] = fullSections.map((section) => ({
  ...section,
  lessons: section.lessons.map((item) =>
    item.isPreview ? item : { ...item, video: null, content: "" },
  ),
}));

export const courseSummary: CourseSummary = {
  id: "0195aa00-1111-7111-8111-111111111111",
  title: "첫 문장 지우기",
  slug: "first-sentence",
  sessions: 0,
  sessionMinutes: 0,
  summary: "첫 문장을 지우고 읽어 보는 연습입니다.",
  thumbnail,
  categoryId: category.id,
  categoryName: category.name,
  instructorId: instructor.id,
  instructorName: instructor.name,
  level: "beginner",
  levelLabel: "입문",
  status: "published",
  statusLabel: "공개",
  price: 99000,
  discountPrice: 69000,
  salePrice: 69000,
  priceLabel: formatMoney(69000),
  originalPriceLabel: formatMoney(99000),
  discountRate: 30,
  discountEndsLabel: at("2026-12-31T23:59:00+09:00"),
  discountEndsAt: "2026-12-31T14:59:00.000Z",
  isFree: false,
  lessonCount: 4,
  totalDurationSeconds: 3300,
  totalDurationLabel: formatDuration(3300),
  enrollmentCount: 128,
  rating: 4.8,
  ratingLabel: formatRating(4.8 * 23, 23),
  reviewCount: 23,
  createdLabel: at("2026-09-01T09:00:00+09:00"),
  publishedLabel: at("2026-09-10T10:00:00+09:00"),
};
export const course: CourseView = {
  ...courseSummary,
  description:
    "## 이런 분께 맞아요\n\n- 메일 하나에 삼십 분이 걸리는 분\n- 첫 문장에서 자주 막히는 분",
  instructor,
  sections: publicSections,
  enrollment: null,
};

// ── 수강생·수강 ───────────────────────────────────────────────────
export const student: StudentView = {
  id: "0195aa00-9999-7999-8999-999999999999",
  name: "이서연",
  email: "seoyeon@example.test",
  emailVerified: true,
  enrollmentCount: 2,
  completedCount: 1,
  createdLabel: at("2026-09-12T14:20:00+09:00"),
};
export const enrollment: EnrollmentView = {
  id: "0195aa00-5555-7555-8555-555555555555",
  courseId: course.id,
  courseTitle: course.title,
  courseSlug: course.slug,
  thumbnail,
  userId: student.id,
  userEmail: student.email,
  userName: student.name,
  orderId: "0195aa00-3333-7333-8333-333333333333",
  source: "order",
  sourceLabel: "결제",
  status: "active",
  statusLabel: "수강 중",
  progressPercent: 50,
  completedLessons: 2,
  lessonCount: 4,
  lastLessonId: lessonIds[2],
  startedLabel: at("2026-10-14T10:00:00+09:00"),
  completedLabel: null,
  expiresLabel: null,
  certificateId: null,
};
export const player: PlayerView = {
  enrollmentId: enrollment.id,
  course: {
    id: course.id,
    title: course.title,
    slug: course.slug,
    sessions: course.sessions,
    thumbnail,
  },
  sections: fullSections,
  progress: [
    { lessonId: lessonIds[0], positionSeconds: 480, completed: true },
    { lessonId: lessonIds[1], positionSeconds: 720, completed: true },
    { lessonId: lessonIds[2], positionSeconds: 310, completed: false },
  ],
  progressPercent: 50,
  completedLessons: 2,
  lessonCount: 4,
  lastLessonId: lessonIds[2],
  certificateId: null,
};
/** 돌아온 원고 한 장과 코치가 읽는 중인 원고 한 장. */
export const returnedManuscript: ManuscriptView = {
  id: "0195aa00-aaab-7aaa-8aaa-aaaaaaaaaaab",
  body: returnedItem.body,
  concern: "long",
  concernLabel: "길다",
  question: returnedItem.question,
  startsAt: "2026-10-10T10:00:00.000Z",
  startsLabel: "10월 10일 토요일 19:00",
  minutes: 20,
  courseTitle: null,
  status: "returned",
  statusLabel: "돌아옴",
  marks: draftMarks(returnedItem.body, returnedItem.marks),
  letter: returnedItem.letter,
  sentLabel: "10월 7일 수요일",
  returnedLabel: "10월 10일 토요일",
  deleteLabel: "2027년 1월 8일",
  canCancel: false,
  writer: student.name,
};
export const sentManuscript: ManuscriptView = {
  ...returnedManuscript,
  id: "0195aa00-aaab-7aaa-8aaa-aaaaaaaaaaac",
  body: "이번 분기 제안서 첫 문단인데 회사 소개가 너무 길어서 정작 무엇을 제안하는지가 세 번째 문장에야 나옵니다. 줄이고 싶은데 어느 것을 빼야 할지 모르겠습니다.",
  question: "",
  startsAt: "2026-10-16T10:00:00.000Z",
  startsLabel: "10월 16일 금요일 19:00",
  status: "sent",
  statusLabel: "코치가 읽는 중",
  marks: [],
  letter: "",
  returnedLabel: null,
  deleteLabel: "2027년 1월 14일",
  canCancel: true,
};
export const proof: ProofView = { ...sampleData.proofs.find((item) => item.place === "sample")!, id: "0195aa00-aaab-7aaa-8aaa-aaaaaaaaaaad" };
export const allowance: AllowanceView = allowanceOf([], []);
export const slots: SlotDayView[] = ["15 목", "16 금", "17 토", "18 일", "19 월", "20 화", "21 수"].map((text, i) => {
  const [day, weekday] = text.split(" ");
  return {
    date: `2026-10-${day}`,
    day: Number(day),
    weekday,
    label: `10월 ${day}일 ${weekday}요일`,
    times: i % 3 === 2 ? [] : ["19:00", "20:00", "21:00"].map((label, j) => ({ startsAt: `2026-10-${day}T1${j}:00:00.000Z`, label, open: j !== i % 3 })),
  };
});
export const hours: CoachHoursView = sampleData.hours;
export const certificate: CertificateView = {
  id: "0195aa00-cccc-7ccc-8ccc-cccccccccccc",
  number: "CERT-2026-000128",
  enrollmentId: enrollment.id,
  courseId: course.id,
  courseTitle: course.title,
  instructorName: instructor.name,
  userName: student.name,
  userEmail: student.email,
  totalDurationLabel: course.totalDurationLabel,
  issuedLabel: at("2026-10-20T18:30:00+09:00"),
  issuedAt: "2026-10-20T09:30:00.000Z",
};

// ── 주문·결제·환불 ─────────────────────────────────────────────────
const orderNumber = "order-0195aa00-3333-7333-8333-333333333333";
export const payment: PaymentView = {
  id: "0195aa00-4444-7444-8444-444444444444",
  orderId: "0195aa00-3333-7333-8333-333333333333",
  providerOrderId: orderNumber,
  displayOrderNumber: formatOrderNumber(orderNumber),
  status: "done",
  statusLabel: "결제 완료",
  amount: 69000,
  amountLabel: formatMoney(69000),
  refundedAmount: 0,
  refundedLabel: "0원",
  refundableAmount: 69000,
  mode: "test",
  method: "카드",
  receiptUrl: null,
  lastError: null,
  pendingRefundId: null,
  createdLabel: at("2026-10-14T10:00:00+09:00"),
};
/** 네 레슨짜리 강의를 결제하고 이틀 뒤에 `used` 레슨를 들은 주문의 환불 계산. */
export const storyRefund = (paid: number, used: number, title = course.title, unit: RefundUnit = "레슨") =>
  refundView(
    calculateRefund({
      paid,
      refunded: 0,
      paidAt: new Date("2026-10-14T10:00:00+09:00"),
      requestedAt: new Date("2026-10-16T11:20:00+09:00"),
      parts: [{ title, unit, total: 4, used, weight: 1, endsAt: null }],
      policy: refundPolicy(),
    }),
  );
const refundQuote = storyRefund(69000, 2);
export const order: OrderView = {
  id: payment.orderId,
  number: orderNumber,
  displayNumber: formatOrderNumber(orderNumber),
  customerId: student.id,
  customerEmail: student.email,
  itemType: "course",
  itemTypeLabel: "강의",
  itemId: course.id,
  itemTitle: course.title,
  courseId: course.id,
  productId: null,
  status: "confirmed",
  statusLabel: "결제 완료",
  paymentStatus: "paid",
  paymentLabel: "결제 완료",
  listPrice: 99000,
  discount: 30000,
  couponDiscount: 0,
  couponCode: null,
  total: 69000,
  totalLabel: formatMoney(69000),
  createdLabel: at("2026-10-14T09:58:00+09:00"),
  expiresLabel: at("2026-10-14T10:28:00+09:00"),
  listPriceLabel: formatMoney(99000),
  discountLabel: formatMoney(30000),
  couponDiscountLabel: formatMoney(0),
  payment,
  refunds: [],
  refundRequest: null,
  canRequestRefund: true,
  refundQuote,
  enrollmentId: enrollment.id,
  purchaseId: null,
  history: [
    {
      id: "history-1",
      action: "주문 생성",
      createdLabel: at("2026-10-14T09:58:00+09:00"),
    },
    {
      id: "history-2",
      action: "결제 승인",
      createdLabel: at("2026-10-14T10:00:00+09:00"),
    },
    {
      id: "history-3",
      action: "수강 시작",
      createdLabel: at("2026-10-14T10:00:00+09:00"),
    },
  ],
};
export const refundRequest: RefundRequestView = {
  id: "0195aa00-6666-7666-8666-666666666666",
  orderId: order.id,
  displayNumber: order.displayNumber,
  customerEmail: order.customerEmail,
  itemTitle: order.itemTitle,
  amount: order.total,
  amountLabel: order.totalLabel,
  refundedLabel: "0원",
  quote: refundQuote,
  reason: "기대했던 내용과 달라 환불을 요청합니다. 2강까지만 들었습니다.",
  status: "pending",
  statusLabel: "대기",
  note: "",
  createdLabel: at("2026-10-16T11:20:00+09:00"),
  decidedLabel: null,
};
export const coupon: CouponView = {
  id: "0195aa00-7777-7777-8777-777777777777",
  code: "WELCOME10",
  name: "첫 수강 10% 할인",
  type: "percent",
  typeLabel: "정률",
  value: 10,
  valueLabel: "10%",
  minAmount: 30000,
  minAmountLabel: formatMoney(30000),
  maxDiscount: 20000,
  courseId: null,
  courseTitle: null,
  productId: null,
  productTitle: null,
  startsLabel: at("2026-10-01T00:00:00+09:00"),
  endsLabel: at("2026-12-31T23:59:00+09:00"),
  startsAt: "2026-09-30T15:00:00.000Z",
  endsAt: "2026-12-31T14:59:00.000Z",
  usageLimit: 100,
  usedCount: 12,
  usageLabel: "12/100회",
  perUserLimit: 1,
  active: true,
  status: "active",
  statusLabel: "사용 가능",
  createdLabel: at("2026-09-28T15:00:00+09:00"),
};
export const quote: QuoteView = {
  itemType: "course",
  itemId: course.id,
  itemTitle: course.title,
  requiresContact: false,
  listPrice: 99000,
  listPriceLabel: formatMoney(99000),
  discount: 30000,
  couponCode: null,
  couponDiscount: 0,
  couponDiscountLabel: formatMoney(0),
  couponError: null,
  total: 69000,
  totalLabel: formatMoney(69000),
  isFree: false,
  alreadyEnrolled: false,
  refundPolicy: refundPolicyLines(refundPolicy()),
};
export const checkoutView: CheckoutView = {
  id: order.id,
  orderId: order.number,
  orderName: course.title,
  amount: 69000,
  free: false,
  itemType: "course",
  itemId: course.id,
  continueUrl: `/learn/${course.id}`,
  clientKey: "storybook-only",
  customerKey: student.id,
  customerEmail: student.email,
  successUrl: "https://example.test/storybook/checkout/result",
  failUrl: "https://example.test/storybook/checkout/result",
  mode: "test",
};

// ── 디지털 상품·구매·리드 ─────────────────────────────────────────
export const productFiles: ProductFileView[] = [
  {
    id: "0195aa00-f101-7f11-8f11-f11111111101",
    name: "nextjs-app-router-cheatsheet.pdf",
    contentType: "application/pdf",
    size: 2_457_600,
    sizeLabel: "2.3MB",
    position: 0,
    status: "ready",
  },
  {
    id: "0195aa00-f102-7f11-8f11-f11111111102",
    name: "starter-template.zip",
    contentType: "application/zip",
    size: 512_000,
    sizeLabel: "500KB",
    position: 1,
    status: "ready",
  },
];
export const product: ProductView = {
  id: "0195aa00-d111-7d11-8d11-d11111111111",
  title: "원고지 양식 (PDF)",
  slug: "nextjs-app-router-cheatsheet",
  summary: "강의 핵심을 12쪽으로 압축한 치트시트와 스타터 템플릿",
  thumbnail: { url: "/sample/desk-morning.webp", width: 1280, height: 720, thumb: "/sample/desk-morning.webp" },
  categoryId: category.id,
  categoryName: category.name,
  kind: "file",
  kindLabel: "파일",
  status: "published",
  statusLabel: "공개",
  price: 19000,
  discountPrice: 9900,
  salePrice: 9900,
  priceLabel: formatMoney(9900),
  originalPriceLabel: formatMoney(19000),
  discountRate: 48,
  discountEndsLabel: at("2026-12-31T23:59:00+09:00"),
  discountEndsAt: "2026-12-31T14:59:00.000Z",
  isFree: false,
  downloadLimit: 10,
  fileCount: 2,
  courseCount: 0,
  purchaseCount: 57,
  createdLabel: at("2026-09-20T11:00:00+09:00"),
  publishedLabel: at("2026-09-22T10:00:00+09:00"),
  description:
    "## 이런 내용이 담겨 있어요\n\n- 원고지 양식\n- 고칠 말 목록",
  files: productFiles,
  courses: [],
  purchase: null,
};
export const bundle: ProductView = {
  id: "0195aa00-d222-7d22-8d22-d22222222222",
  title: "짧은 강의와 원고지 묶음",
  slug: "nextjs-starter-bundle",
  summary: "입문 강의와 치트시트·스타터 템플릿을 한 번에",
  thumbnail,
  categoryId: category.id,
  categoryName: category.name,
  kind: "bundle",
  kindLabel: "강의 묶음",
  status: "published",
  statusLabel: "공개",
  price: 109000,
  discountPrice: 79000,
  salePrice: 79000,
  priceLabel: formatMoney(79000),
  originalPriceLabel: formatMoney(109000),
  discountRate: 28,
  discountEndsLabel: null,
  discountEndsAt: null,
  isFree: false,
  downloadLimit: null,
  fileCount: 1,
  courseCount: 1,
  purchaseCount: 21,
  createdLabel: at("2026-10-01T09:30:00+09:00"),
  publishedLabel: at("2026-10-02T10:00:00+09:00"),
  description:
    "강의와 자료를 묶어 더 저렴하게. 구매 즉시 강의 수강이 시작되고 자료는 바로 내려받을 수 있습니다.",
  files: [{ ...productFiles[0], id: "0195aa00-f103-7f11-8f11-f11111111103" }],
  courses: [
    {
      id: course.id,
      title: course.title,
      slug: course.slug,
      thumbnail: course.thumbnail,
      lessonCount: course.lessonCount,
    },
  ],
  purchase: null,
};
export const purchase: PurchaseView = {
  id: "0195aa00-e111-7e11-8e11-e11111111111",
  productId: product.id,
  productTitle: product.title,
  productSlug: product.slug,
  thumbnail: product.thumbnail,
  kind: "file",
  kindLabel: product.kindLabel,
  userId: student.id,
  userEmail: student.email,
  userName: student.name,
  orderId: "0195aa00-3333-7333-8333-333333333336",
  source: "order",
  sourceLabel: "결제",
  status: "active",
  statusLabel: "구매 완료",
  downloadCount: 3,
  downloadLimit: 10,
  downloadsLabel: "3/10회",
  files: productFiles,
  courses: [],
  purchasedLabel: at("2026-10-18T15:40:00+09:00"),
  lastDownloadedLabel: at("2026-10-21T09:10:00+09:00"),
};
export const lead: LeadView = {
  id: "0195aa00-ad11-7a11-8a11-a11111111111",
  userId: student.id,
  name: student.name,
  email: student.email,
  phone: "010-1234-5678",
  source: "free_product",
  sourceLabel: "무료 자료",
  itemTitle: "의자 높이 맞추는 법 (무료)",
  courseId: null,
  productId: "0195aa00-d333-7d33-8d33-d33333333333",
  consent: true,
  note: "",
  createdLabel: at("2026-10-22T13:05:00+09:00"),
};

// ── 수강평·Q&A ───────────────────────────────────────────────────
export const review: ReviewView = {
  id: "0195aa00-8888-7888-8888-888888888888",
  courseId: course.id,
  courseTitle: course.title,
  userId: student.id,
  userName: student.name,
  rating: 5,
  content:
    "폴더 구조를 왜 이렇게 나누는지 이유까지 설명해 주셔서 회사 프로젝트에 바로 적용했어요.",
  status: "visible",
  statusLabel: "공개",
  adminReply: null,
  adminRepliedLabel: null,
  createdLabel: at("2026-10-18T21:10:00+09:00"),
};
export const question: QuestionView = {
  id: "0195aa00-8a8a-7888-8888-888888888801",
  courseId: course.id,
  courseTitle: course.title,
  lessonId: lessonIds[3],
  lessonTitle: fullSections[1].lessons[1].title,
  userId: student.id,
  userName: student.name,
  title: "서버 액션에서 revalidatePath 가 안 먹어요",
  content:
    "폼 제출 후 목록이 갱신되지 않습니다. 강의 영상과 같은 코드인데 어디를 확인해야 할까요?",
  status: "answered",
  statusLabel: "답변 완료",
  pinned: false,
  commentCount: 1,
  createdLabel: at("2026-10-19T09:40:00+09:00"),
  comments: [
    {
      id: "0195aa00-8a8a-7888-8888-888888888802",
      questionId: "0195aa00-8a8a-7888-8888-888888888801",
      authorType: "admin",
      authorName: instructor.name,
      content:
        "클라이언트에서 경로를 `/items` 로 넘기고 있는지 확인해 보세요. 동적 세그먼트는 실제 경로여야 합니다.",
      isAnswer: true,
      createdLabel: at("2026-10-19T13:05:00+09:00"),
    },
  ],
};

// ── 공지·배너 ────────────────────────────────────────────────────
export const notice: NoticeView = {
  id: "0195aa00-abab-7aaa-8aaa-aaaaaaaaaaaa",
  title: "10월 신규 강의 오픈 및 할인 안내",
  content:
    "10월 한 달간 신규 강의를 30% 할인합니다. 수강 기간 제한은 없습니다.",
  pinned: true,
  status: "published",
  statusLabel: "공개",
  publishedLabel: at("2026-10-01T10:00:00+09:00"),
  createdLabel: at("2026-09-30T17:30:00+09:00"),
};
export const banner: BannerView = {
  id: "0195aa00-bbbb-7bbb-8bbb-bbbbbbbbbbbb",
  title: "가을 맞이 전 강의 30% 할인",
  image: { url: "/sample/desk-evening.webp", width: 1500, height: 1000 },
  mobileImage: null,
  linkUrl: "/courses",
  headline: "",
  text: "",
  color: "",
  position: 0,
  active: true,
  startsLabel: at("2026-10-01T00:00:00+09:00"),
  endsLabel: at("2026-10-31T23:59:00+09:00"),
  startsAt: "2026-09-30T15:00:00.000Z",
  endsAt: "2026-10-31T14:59:00.000Z",
};

// ── 대시보드·설정 ────────────────────────────────────────────────
export const dashboard: DashboardView = {
  courses: 12,
  students: 348,
  enrollments: 512,
  activeEnrollments: 431,
  grossLabel: "28,560,000원",
  netLabel: "27,320,000원",
  refundedLabel: "1,240,000원",
  needsReview: 2,
  pendingRefunds: 1,
  openQuestions: 4,
  completionRate: 38,
  recent: [order],
  monthly: [
    { month: "2026-05", sales: 3120000, salesLabel: "3,120,000원", enrollments: 58 },
    { month: "2026-06", sales: 3980000, salesLabel: "3,980,000원", enrollments: 71 },
    { month: "2026-07", sales: 4450000, salesLabel: "4,450,000원", enrollments: 83 },
    { month: "2026-08", sales: 5210000, salesLabel: "5,210,000원", enrollments: 96 },
    { month: "2026-09", sales: 5690000, salesLabel: "5,690,000원", enrollments: 104 },
    { month: "2026-10", sales: 6110000, salesLabel: "6,110,000원", enrollments: 100 },
  ],
  topCourses: [
    { id: course.id, title: course.title, enrollments: 128, completionRate: 42 },
    {
      id: "0195aa00-1111-7111-8111-111111111112",
      title: "TypeScript 타입 설계 패턴",
      enrollments: 96,
      completionRate: 35,
    },
    {
      id: "0195aa00-1111-7111-8111-111111111113",
      title: "디자인 시스템 구축 실무",
      enrollments: 64,
      completionRate: 51,
    },
  ],
};
export const settings: SettingsView = {
  name: "샘플 아카데미",
  mode: "test",
  orderExpiryMinutes: 30,
  refundWindowDays: 7,
  refundFullProgress: 0,
  paymentReady: false,
  databaseReady: true,
  storageReady: true,
  appUrl: "https://academy.example.test",
};

/** 견본 플랫폼을 채운 화면. 관리자 화면을 소개용으로 찍을 때도 쓴다: `parameters: { apiMock: { data: sampleStore } }` */
export const sampleStore = {
  ...sampleData,
  courses: sampleData.courses.map((item) => ({
    ...item,
    createdLabel: course.createdLabel,
    publishedLabel: course.publishedLabel,
  })),
  enrollments: [],
  manuscripts: [],
  proofs: sampleData.proofs,
  purchases: [],
  reviews: [],
  questions: [],
};
export function listQuery<T>(
  items: T[],
  state: "ready" | "loading" | "error" = "ready",
): ListQuery<T> {
  return {
    data: {
      items,
      total: items.length,
      page: 1,
      limit: 10,
      totalPages: items.length ? 1 : 0,
    },
    isLoading: state === "loading",
    isFetching: false,
    isSuccess: state === "ready",
    isError: state === "error",
    error: state === "error" ? "데이터를 불러오지 못했습니다." : null,
  };
}
