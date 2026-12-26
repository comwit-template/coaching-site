import { kstDay } from "./format";
import type { RefundQuoteView } from "./types";

/**
 * 환불 금액 계산. 서버, 화면, 스토리북이 모두 이 파일만 쓴다. DB와 시계를 읽지 않는다.
 *
 * 짧은 강의는 평생교육법 시행령 별표 3 비고 4(녹화한 원격교육)대로 낸 돈에서 실제로 들은 레슨의 값만 뺀다.
 * 코칭 과정은 비고 5(회차 단위 수업)대로 남은 횟수를 돌려준다. 두 계산은 같은 식이고 세는 것만 다르다.
 * 위약금은 받지 않는다. 가게는 이보다 넉넉하게만 바꿀 수 있다(`refundPolicy` 가 하한을 지킨다).
 */

/** 전자상거래법 제17조의 청약철회 기간. 이보다 짧게 정할 수 없다. */
export const MIN_REFUND_WINDOW_DAYS = 7;

export type RefundPolicy = {
  /** 결제한 다음 날부터 세는 날 수. 이 기간에는 수강 기간이 끝났어도 들은 만큼만 뺀다. */
  windowDays: number;
  /** 위 기간 안에서 들은 비율이 이 값(%)보다 적으면 전액을 돌려준다. 0이면 쓰지 않는다. */
  fullProgress: number;
};
export function refundPolicy(input: Partial<RefundPolicy> = {}): RefundPolicy {
  return {
    windowDays: Math.max(
      MIN_REFUND_WINDOW_DAYS,
      Math.trunc(input.windowDays ?? MIN_REFUND_WINDOW_DAYS),
    ),
    fullProgress: Math.min(100, Math.max(0, input.fullProgress ?? 0)),
  };
}

/** 레슨은 짧은 강의, 번은 코칭 과정에서 만나는 횟수, 파일은 파일 상품. */
export type RefundUnit = "레슨" | "번" | "파일";

/** 값을 따로 셈하는 한 덩어리. 강의나 코칭 과정 하나, 또는 파일 상품의 파일 묶음. */
export type RefundPart = {
  title: string;
  unit: RefundUnit;
  total: number;
  /** 연 레슨, 쓴 횟수, 내려받은 파일 수. */
  used: number;
  /** 묶음에서 낸 돈을 나누는 비율(정가). 모두 0이면 레슨 수로 나눈다. */
  weight: number;
  /** 이 강의를 볼 수 있는 마지막 때. 기한이 없으면 null. */
  endsAt: Date | null;
};
export type RefundInputs = {
  /** 쿠폰과 할인을 뺀, 실제로 낸 돈. */
  paid: number;
  /** 이미 돌려준 돈. */
  refunded: number;
  paidAt: Date;
  /** 환불을 신청한 때. 처리가 늦어져도 손님에게 불리해지지 않도록 기간은 이때로 본다. */
  requestedAt: Date;
  parts: RefundPart[];
  policy: RefundPolicy;
};
export type RefundLine = {
  title: string;
  unit: RefundPart["unit"];
  total: number;
  used: number;
  /** 이 덩어리에 해당하는 낸 돈. */
  share: number;
  /** 쓴 만큼 뺀 돈. */
  deduction: number;
  ended: boolean;
};
export type RefundReason =
  /** 들은 것이 없다 */
  | "unused"
  /** 가게가 정한 전액 환불 범위 안이다 */
  | "full"
  /** 쓴 만큼 뺐다 */
  | "used"
  /** 모두 들었거나 기간이 끝나 남은 것이 없다 */
  | "none"
  /** 돌려줄 돈을 이미 다 돌려줬다 */
  | "settled";
export type RefundQuote = {
  /** 지금 돌려줄 돈. */
  amount: number;
  /** 결제에 남아 있는 돈. 관리자가 늘릴 수 있는 한도다. */
  max: number;
  paid: number;
  refunded: number;
  deduction: number;
  reason: RefundReason;
  lines: RefundLine[];
  policy: RefundPolicy;
};

/** 결제한 날은 세지 않는다(민법의 초일 불산입). 한국 날짜로 며칠째인지 돌려준다. */
export const daysSincePayment = (paidAt: Date, now: Date) =>
  Math.round((Date.parse(kstDay(now)) - Date.parse(kstDay(paidAt))) / 86_400_000);

/** 금액을 비율대로 나눈다. 남는 원은 나머지가 큰 쪽에 1원씩 주어 합이 항상 `amount` 와 같다. */
export function splitWon(amount: number, weights: number[]): number[] {
  const sum = weights.reduce((total, weight) => total + weight, 0);
  if (!sum) return weights.map((_, index) => (index ? 0 : amount));
  const exact = weights.map((weight) => (amount * weight) / sum);
  const shares = exact.map(Math.floor);
  const rest = amount - shares.reduce((total, share) => total + share, 0);
  exact
    .map((value, index) => ({ index, left: value - Math.floor(value) }))
    .sort((a, b) => b.left - a.left || a.index - b.index)
    .slice(0, rest)
    .forEach(({ index }) => shares[index]++);
  return shares;
}

/** 쓴 만큼 뺄 돈. 1원 아래는 버린다. 손님에게 덜 빼는 쪽이다. */
export const usedWon = (paid: number, total: number, used: number) =>
  total ? Math.floor((paid * Math.min(Math.max(0, used), total)) / total) : 0;

export function calculateRefund(input: RefundInputs): RefundQuote {
  const { paid, refunded, policy } = input;
  const within =
    daysSincePayment(input.paidAt, input.requestedAt) <= policy.windowDays;
  const parts = input.parts.map((part) => ({
    ...part,
    used: Math.min(Math.max(0, part.used), part.total),
    ended: !within && part.endsAt !== null && part.endsAt <= input.requestedAt,
  }));
  const priced = parts.some((part) => part.weight > 0);
  const shares = splitWon(
    paid,
    parts.map((part) => (priced ? part.weight : part.total)),
  );
  const lines: RefundLine[] = parts.map(({ title, unit, total, used, ended }, index) => ({
    title,
    unit,
    total,
    used,
    ended,
    share: shares[index],
    deduction: ended ? shares[index] : usedWon(shares[index], total, used),
  }));
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const used = lines.reduce((sum, line) => sum + line.used, 0);
  const untouched = lines.every((line) => !line.used && !line.ended);
  const full =
    within && total > 0 && (used / total) * 100 < policy.fullProgress;
  const deduction =
    untouched || full ? 0 : lines.reduce((sum, line) => sum + line.deduction, 0);
  const max = Math.max(0, paid - refunded);
  const amount = Math.max(0, max - deduction);
  return {
    amount,
    max,
    paid,
    refunded,
    deduction,
    reason: amount
      ? untouched
        ? "unused"
        : full
          ? "full"
          : "used"
      : deduction >= paid
        ? "none"
        : "settled",
    lines,
    policy,
  };
}

/** 관리자가 돌려줄 금액을 정한다. 계산한 금액보다 적게는 못 하고, 늘리면 이유가 있어야 한다. 안 되면 이유를 글로 돌려준다. */
export function checkRefundAmount(
  quote: Pick<RefundQuote, "amount" | "max">,
  amount: number,
  note: string,
): string | null {
  if (amount < 1) return "돌려줄 금액이 0원입니다. 금액을 늘리려면 이유와 함께 적어주세요.";
  if (amount > quote.max)
    return `결제에 남은 ${formatWon(quote.max)}까지만 환불할 수 있습니다.`;
  if (amount < quote.amount)
    return `계산한 금액 ${formatWon(quote.amount)}보다 적게 환불할 수 없습니다.`;
  if (amount > quote.amount && note.trim().length < 2)
    return `계산한 금액은 ${formatWon(quote.amount)}입니다. 더 돌려주는 이유를 적어주세요.`;
  return null;
}

/** 강의 소개와 결제 화면에 짧게 적는 환불 기준. 자세한 글은 `refundPolicyLines` 가 만든다. */
export const LESSON_REFUND_SHORT =
  "아직 들은 레슨이 없으면 낸 금액을 모두, 있으면 들은 레슨만큼만 빼고 돌려드립니다.";
/** 코칭 과정의 환불 기준. 홈, 과정과 가격, 과정 소개, 결제 화면에 나온다. */
export const SESSION_REFUND_SHORT =
  "언제든 환불을 신청할 수 있습니다. 이용한 횟수만큼만 차감합니다.";

// ── 화면에 보이는 글 ─────────────────────────────────────────────
/** `formatMoney` 는 0을 「무료」로 쓴다. 환불에서는 0원이라고 적는다. */
export const formatWon = (amount: number) =>
  `${amount.toLocaleString("ko-KR")}원`;

const minusWon = (amount: number) =>
  amount ? `−${formatWon(amount)}` : formatWon(0);

/** 단위마다 다른 말. 묶음에 여러 단위가 섞이면 레슨으로 적는다. */
const words: Record<RefundUnit, { some: string; none: string; all: string; not: string }> = {
  레슨: { some: "들은 레슨", none: "들은 레슨이", all: "레슨을 모두 들어", not: "아직 듣지 않았어요" },
  번: { some: "쓴 횟수", none: "쓴 횟수가", all: "횟수를 모두 써서", not: "아직 쓰지 않았어요" },
  파일: { some: "내려받은 파일", none: "내려받은 파일이", all: "파일을 모두 내려받아", not: "아직 내려받지 않았어요" },
};
const only = (quote: RefundQuote, unit: RefundUnit) =>
  quote.lines.length > 0 && quote.lines.every((line) => line.unit === unit);

export function refundSummary(quote: RefundQuote): string {
  const word = words[only(quote, "번") ? "번" : only(quote, "파일") ? "파일" : "레슨"];
  switch (quote.reason) {
    case "unused":
      return `${word.none} 없어 ${quote.refunded ? "남은" : "낸"} 금액을 모두 돌려드려요.`;
    case "full":
      return `결제하고 ${quote.policy.windowDays}일 안이고 쓴 비율이 ${quote.policy.fullProgress}%보다 적어 모두 돌려드려요.`;
    case "used":
      return `낸 금액에서 ${word.some}만큼만 빼고 돌려드려요.`;
    case "none":
      if (quote.lines.some((line) => line.ended))
        return "볼 수 있는 기간이 끝나 계산한 환불 금액이 없어요.";
      return `${word.all} 계산한 환불 금액이 없어요.`;
    case "settled":
      return "이미 돌려드린 금액을 빼면 남은 환불 금액이 없어요.";
  }
}
/** 한 줄 계산식. 예: `48,000원 ÷ 레슨 12개 × 3개`, `220,000원 ÷ 4번 × 1번` */
export const refundFormula = (line: RefundLine) =>
  line.ended
    ? "볼 수 있는 기간이 끝났어요"
    : !line.used
      ? words[line.unit].not
      : line.unit === "번"
        ? `${formatWon(line.share)} ÷ ${line.total}번 × ${line.used}번`
        : `${formatWon(line.share)} ÷ ${line.unit} ${line.total}개 × ${line.used}개`;

/** 이용 안내와 결제 화면에 보이는 환불 기준. 설정을 바꾸면 글도 따라 바뀐다. `units` 는 사는 것에 든 단위다. */
export function refundPolicyLines(
  policy: RefundPolicy,
  units: RefundUnit[] = ["레슨"],
): string[] {
  const sessions = units.includes("번");
  const lessons = !sessions || units.some((unit) => unit !== "번");
  const full = (some: string) =>
    policy.fullProgress
      ? [
          `결제 후 ${policy.windowDays}일 안에 ${some} ${policy.fullProgress}% 미만인 경우에도 전액 환불합니다.`,
        ]
      : [];
  return [
    ...(sessions
      ? [
          "이용 전에는 결제 금액을 전액 환불합니다.",
          ...full("쓴 횟수가"),
          "쓴 횟수가 있으면 결제 금액에서 이용 금액(결제 금액 ÷ 전체 횟수 × 이용 횟수)을 뺍니다. 결제 후 보낸 원고 한 문단을 코칭 1회로 봅니다.",
          "첫 문단 무료 코칭과 시작 전에 취소한 예약은 이용 횟수에서 제외합니다. 이용하지 않을 예약은 환불 신청 전에 먼저 취소해 주세요.",
        ]
      : []),
    ...(lessons
      ? [
          "들은 레슨이 없으면 전액 환불합니다.",
          ...full("들은 레슨이"),
          "들은 레슨이 있으면 결제 금액에서 이용 금액(결제 금액 ÷ 전체 레슨 수 × 들은 레슨 수)을 뺍니다. 조금이라도 재생했거나 ‘이 레슨 마치기’를 누른 레슨은 들은 것으로 봅니다.",
          "묶음 상품은 각 강의의 정가 비율로 결제 금액을 나눠 같은 방식으로 계산합니다. 파일 상품은 내려받은 파일만큼 차감합니다.",
        ]
      : []),
    "쿠폰 할인 후 실제 결제 금액을 기준으로 계산합니다. 사용한 쿠폰은 재발급하지 않습니다.",
    ...(sessions
      ? ["환불 후에는 남은 횟수를 사용할 수 없습니다. 돌려받은 원고는 삭제 예정일까지 볼 수 있습니다."]
      : []),
    ...(lessons
      ? ["환불 후에는 강의와 파일을 이용할 수 없습니다. 이미 받은 수료증은 유지합니다."]
      : []),
    sessions
      ? "내용이 안내와 다르거나 코치 사정으로 만나지 못했다면 환불 사유에 적어 주세요. 확인 후 이용 횟수와 관계없이 환불합니다."
      : "내용이 안내와 다르거나 영상이 나오지 않았다면 환불 사유에 적어 주세요. 확인 후 들은 레슨 수와 관계없이 환불합니다.",
  ];
}

/** 화면에 그대로 그릴 수 있는 모양. 손님과 관리자가 같은 계산을 본다. */
export function refundView(quote: RefundQuote): RefundQuoteView {
  return {
    amount: quote.amount,
    amountLabel: formatWon(quote.amount),
    max: quote.max,
    maxLabel: formatWon(quote.max),
    paidLabel: formatWon(quote.paid),
    refunded: quote.refunded,
    refundedLabel: formatWon(quote.refunded),
    summary: refundSummary(quote),
    lines: quote.lines.map((line) => ({
      title: line.title,
      formula: refundFormula(line),
      deductionLabel: minusWon(line.deduction),
    })),
    coaching: only(quote, "번"),
    policy: refundPolicyLines(quote.policy, quote.lines.length ? quote.lines.map((line) => line.unit) : undefined),
  };
}
