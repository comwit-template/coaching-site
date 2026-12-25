import type { AdminManuscriptsAPI } from "@/services/admin/api/manuscripts";
import { findItem, list, mockApi } from "../runtime";

export const adminManuscripts = {
  findAll: mockApi<AdminManuscriptsAPI["findAll"]>((db, filter, page) => list(db.manuscripts, filter, page)),
  giveBack: mockApi<AdminManuscriptsAPI["giveBack"]>((db, input) => {
    Object.assign(findItem(db.manuscripts, input.id), {
      status: "returned",
      statusLabel: "돌아옴",
      marks: input.marks,
      letter: input.letter,
    });
  }),
  hours: mockApi<AdminManuscriptsAPI["hours"]>((db) => db.hours),
  saveHours: mockApi<AdminManuscriptsAPI["saveHours"]>((db, input) => {
    db.hours = input;
  }),
} satisfies AdminManuscriptsAPI;
