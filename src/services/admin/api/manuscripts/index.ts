import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { giveBack } from "./actions/give-back";
import { hours } from "./actions/hours";
import { saveHours } from "./actions/save-hours";
export const adminManuscripts = resolveActions({ findAll, giveBack, hours, saveHours });
