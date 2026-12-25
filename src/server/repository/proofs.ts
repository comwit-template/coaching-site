import "server-only";
import { and, asc, eq, isNull } from "drizzle-orm";
import type { ProofInput } from "@/lib/course";
import { getDb } from "@/server/db";
import { proofs } from "@/server/db/schema";
import { atomic } from "./atomic";
import { uuid } from "./id";
import { audit, ensure, stamp, updated } from "./support";

/** 첫 화면의 원고와 견본. 놓은 순서대로. */
export async function findAll(publicOnly = false) {
  const db = await getDb();
  return db
    .select()
    .from(proofs)
    .where(and(isNull(proofs.deletedAt), publicOnly ? eq(proofs.active, true) : undefined))
    .orderBy(asc(proofs.place), asc(proofs.position), asc(proofs.createdAt));
}

export async function save(input: ProofInput, actorId: string) {
  return atomic(async (tx, add) => {
    const id = input.id ?? uuid();
    const data = {
      title: input.title,
      kind: input.kind,
      body: input.body,
      marks: JSON.stringify(input.marks),
      place: input.place,
      position: input.position,
      active: input.active,
      ...updated(),
    };
    if (input.id) {
      const rows = await tx
        .select({ id: proofs.id })
        .from(proofs)
        .where(and(eq(proofs.id, id), isNull(proofs.deletedAt)));
      ensure(rows.length, "견본을 찾을 수 없습니다.");
      add(tx.update(proofs).set(data).where(eq(proofs.id, id)));
    } else add(tx.insert(proofs).values({ id, ...stamp(), ...data }));
    add(audit(tx, actorId, "proof.saved", id));
    return id;
  });
}

export async function remove(id: string, actorId: string) {
  await atomic(async (tx, add) => {
    const rows = await tx
      .select({ id: proofs.id })
      .from(proofs)
      .where(and(eq(proofs.id, id), isNull(proofs.deletedAt)));
    ensure(rows.length, "견본을 찾을 수 없습니다.");
    add(tx.update(proofs).set({ deletedAt: new Date(), ...updated() }).where(eq(proofs.id, id)));
    add(audit(tx, actorId, "proof.removed", id));
  });
}
