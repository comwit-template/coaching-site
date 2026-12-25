"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/course";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _send(request: Types.ManuscriptInput): Promise<string> {
  return courseAction(async () => {
    const actor = await requireCustomer();
    return manuscriptRepository.send(actor.id, input.manuscriptSchema.parse(request));
  });
}
export const send = createAction(_send);
