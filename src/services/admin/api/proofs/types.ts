import type * as Types from "@/lib/course";
export type * from "@/lib/course";
export interface AdminProofsAPI {
  /** 첫 화면의 원고와 견본. 숨긴 것도 나온다. */
  findAll(): Promise<Types.ProofView[]>;
  save(request: Types.ProofInput): Promise<string>;
  remove(id: string): Promise<void>;
}
