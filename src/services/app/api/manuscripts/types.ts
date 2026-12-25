import type * as Types from "@/lib/course";
export type * from "@/lib/course";
export interface ManuscriptsAPI {
  /** 첫 화면의 원고와 고친 글 견본. */
  proofs(): Promise<Types.ProofView[]>;
  /** 내일부터 두 주. 이미 찬 시각은 `open: false`. */
  slots(): Promise<Types.SlotDayView[]>;
  /** 이번에 보내면 어디서 한 번을 쓰는지. 로그인하지 않았으면 첫 한 문단으로 답한다. */
  allowance(): Promise<Types.AllowanceView>;
  /** 내가 보낸 원고. 최근 것부터. */
  findAll(): Promise<Types.ManuscriptView[]>;
  /** 내 원고가 아니거나 지운 원고면 null. */
  find(id: string): Promise<Types.ManuscriptView | null>;
  /** 원고를 보내고 시간을 잡는다. 새 원고의 id 를 돌려준다. */
  send(request: Types.ManuscriptInput): Promise<string>;
  /** 만나기 전에 취소한다. 횟수와 시간이 돌아온다. */
  cancel(id: string): Promise<void>;
  /** 돌아온 원고를 지금 지운다. */
  erase(id: string): Promise<void>;
}
