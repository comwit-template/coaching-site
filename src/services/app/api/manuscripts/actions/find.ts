"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction, presentManuscript } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _find(id: string): Promise<Types.ManuscriptView | null> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    const parsed = input.entityId.safeParse(id);
    const row = parsed.success ? await manuscriptRepository.findOne(parsed.data, actor.id) : null;
    return row && presentManuscript(row);
  });
}
export const find = createAction(_find);
