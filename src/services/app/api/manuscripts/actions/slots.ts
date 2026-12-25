"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
async function _slots(): Promise<Types.SlotDayView[]> {
  return courseAction(async () => {
    return manuscriptRepository.findSlots();
  });
}
export const slots = createAction(_slots);
