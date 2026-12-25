import type * as Types from "@/lib/course";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type * from "@/lib/course";
export interface AdminManuscriptsAPI {
  /** 읽을 원고가 먼저, 만나는 시간이 빠른 것부터. */
  findAll(filter: Types.ListFilter, pageable: PageRequest): Promise<Pageable<Types.ManuscriptView>>;
  /** 고친 원고를 돌려준다. 이미 돌려준 원고도 다시 고칠 수 있다. */
  giveBack(request: Types.ReturnInput): Promise<void>;
  hours(): Promise<Types.CoachHoursView>;
  saveHours(request: Types.CoachHoursInput): Promise<void>;
}
