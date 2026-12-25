import type { ProofPlace } from "@/lib/course";
export const placeLabels: Record<ProofPlace, string> = {
  hero: "첫 화면 (20칸 10줄)",
  "hero-phone": "첫 화면 휴대폰 (10칸 12줄)",
  sample: "고친 글 견본",
};
/** 자리마다 들어가는 글자 수. 넘으면 첫 화면이 길어진다. */
export const placeCells: Record<ProofPlace, number> = { hero: 200, "hero-phone": 120, sample: 200 };
