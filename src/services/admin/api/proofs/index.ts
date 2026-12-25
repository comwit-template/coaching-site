import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { remove } from "./actions/remove";
import { save } from "./actions/save";
export const adminProofs = resolveActions({ findAll, remove, save });
