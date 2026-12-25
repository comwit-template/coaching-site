import type { AdminProofsAPI } from "@/services/admin/api/proofs";
import { findItem, mockApi } from "../runtime";

export const adminProofs = {
  findAll: mockApi<AdminProofsAPI["findAll"]>((db) => db.proofs),
  save: mockApi<AdminProofsAPI["save"]>((db, input) => {
    const id = input.id ?? crypto.randomUUID();
    const previous = db.proofs.find((item) => item.id === id);
    if (previous) Object.assign(previous, input);
    else db.proofs.push({ ...input, id });
    return id;
  }),
  remove: mockApi<AdminProofsAPI["remove"]>((db, id) => {
    findItem(db.proofs, id);
    db.proofs = db.proofs.filter((item) => item.id !== id);
  }),
} satisfies AdminProofsAPI;
