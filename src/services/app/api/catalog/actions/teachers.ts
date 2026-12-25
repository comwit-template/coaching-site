"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import { courseAction, presentInstructor } from "@/server/course";
import { catalogRepository } from "@/server/repository";
async function _teachers(): Promise<Types.InstructorView[]> {
  return courseAction(async () =>
    (await catalogRepository.findInstructors()).map(presentInstructor),
  );
}
export const teachers = createAction(_teachers);
