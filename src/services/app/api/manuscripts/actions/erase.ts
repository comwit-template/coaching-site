"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _erase(id: string): Promise<void> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    await manuscriptRepository.erase(input.entityId.parse(id), actor.id);
  });
}
export const erase = createAction(_erase);
