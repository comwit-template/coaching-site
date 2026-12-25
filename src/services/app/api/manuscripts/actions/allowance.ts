"use server";
import { createAction } from "@/lib/utils";
import { allowanceOf } from "@/lib/manuscript/desk";
import type * as Types from "../types";
import { courseAction } from "@/server/course";
import { manuscriptRepository } from "@/server/repository";
import { findCustomer } from "@/server/auth";
async function _allowance(): Promise<Types.AllowanceView> {
  return courseAction(async () => {
    const actor = await findCustomer();
    return actor ? manuscriptRepository.findAllowance(actor.id) : allowanceOf([], []);
  });
}
export const allowance = createAction(_allowance);
