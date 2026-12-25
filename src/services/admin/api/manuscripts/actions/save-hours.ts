"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _saveHours(request: Types.CoachHoursInput): Promise<void> {
  return courseAction(async () => {
    const actor = await requireAdmin();
    await manuscriptRepository.saveHours(input.coachHoursSchema.parse(request), actor.id);
  });
}
export const saveHours = createAction(_saveHours);
