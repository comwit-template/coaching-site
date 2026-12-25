"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _cancel(id: string): Promise<void> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    await manuscriptRepository.cancel(input.entityId.parse(id), actor.id);
  });
}
export const cancel = createAction(_cancel);
