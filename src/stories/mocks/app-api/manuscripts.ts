import { concernLabel, slotLabel } from "@/lib/manuscript/desk";
import type { ManuscriptsAPI } from "@/services/app/api/manuscripts";
import { sentManuscript } from "../../fixtures";
import { findItem, mockApi } from "../runtime";

export const manuscripts = {
  proofs: mockApi<ManuscriptsAPI["proofs"]>((db) => db.proofs.filter((item) => item.active)),
  slots: mockApi<ManuscriptsAPI["slots"]>((db) => db.slots),
  allowance: mockApi<ManuscriptsAPI["allowance"]>((db) => db.allowance),
  findAll: mockApi<ManuscriptsAPI["findAll"]>((db) => db.manuscripts),
  find: mockApi<ManuscriptsAPI["find"]>((db, id) => db.manuscripts.find((item) => item.id === id) ?? null),
  send: mockApi<ManuscriptsAPI["send"]>((db, input) => {
    const id = crypto.randomUUID();
    db.manuscripts.unshift({
      ...sentManuscript,
      id,
      body: input.body,
      concern: input.concern,
      concernLabel: concernLabel(input.concern),
      question: input.question ?? "",
      startsAt: input.startsAt,
      startsLabel: slotLabel(new Date(input.startsAt)),
    });
    return id;
  }),
  cancel: mockApi<ManuscriptsAPI["cancel"]>((db, id) => {
    Object.assign(findItem(db.manuscripts, id), { status: "canceled", statusLabel: "취소함", canCancel: false });
  }),
  erase: mockApi<ManuscriptsAPI["erase"]>((db, id) => {
    db.manuscripts = db.manuscripts.filter((item) => item.id !== id);
  }),
} satisfies ManuscriptsAPI;
