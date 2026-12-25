"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _giveBack(request: Types.ReturnInput): Promise<void> {
  return courseAction(async () => {
    const actor = await requireAdmin();
    await manuscriptRepository.giveBack(input.returnSchema.parse(request), actor.id);
  });
}
export const giveBack = createAction(_giveBack);
