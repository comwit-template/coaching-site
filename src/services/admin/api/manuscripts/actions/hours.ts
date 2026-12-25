"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _hours(): Promise<Types.CoachHoursView> {
  return courseAction(async () => {
    await requireAdmin();
    return manuscriptRepository.findHours();
  });
}
export const hours = createAction(_hours);
