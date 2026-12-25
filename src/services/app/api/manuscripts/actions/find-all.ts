"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentManuscript } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _findAll(): Promise<Types.ManuscriptView[]> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    return (await manuscriptRepository.findByUser(actor.id)).map(presentManuscript);
  });
}
export const findAll = createAction(_findAll);
