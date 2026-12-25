"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentProof } from "@/server/course";
import { proofRepository } from "@/server/repository";
async function _proofs(): Promise<Types.ProofView[]> {
  return courseAction(async () => {
    return (await proofRepository.findAll(true)).map(presentProof);
  });
}
export const proofs = createAction(_proofs);
