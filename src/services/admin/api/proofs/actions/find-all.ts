"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentProof } from "@/server/course";
import { proofRepository } from "@/server/repository";
import { requireAdmin } from "@/server/auth";
async function _findAll(): Promise<Types.ProofView[]> {
  return courseAction(async () => {
    await requireAdmin();
    return (await proofRepository.findAll()).map(presentProof);
  });
}
export const findAll = createAction(_findAll);
