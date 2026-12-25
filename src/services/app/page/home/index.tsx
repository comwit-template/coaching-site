"use client";

import { useCatalog } from "@/services/app/state/catalog";
import { useContent } from "@/services/app/state/content";
import { useManuscripts } from "@/services/app/state/manuscripts";
import { CoachSection } from "./coach-section";
import { DeskSection } from "./desk-section";
import { ManuscriptHero } from "./manuscript-hero";
import { ProgramsSection } from "./programs-section";
import { SamplesSection } from "./samples-section";
import { WriteSection } from "./write-section";

// 읽는 상태: useManuscripts proofs(첫 화면 원고와 견본), useCatalog list(코칭과 짧은 강의)·teachers, useContent banners(첫 배너가 책상 사진).
const ALL = {
  filter: { search: "", category: "", level: "", kind: "", sort: "latest" },
  pageable: { page: 1, limit: 20 },
} as const;

export default function Home() {
  const proofs = useManuscripts((state) => state.proofs.suspend()).data;
  const catalog = useCatalog((state) => ({ list: state.list.suspend(ALL), teachers: state.teachers.suspend() }));
  const [desk] = useContent((state) => state.banners.suspend()).data;
  const wide = proofs.find((proof) => proof.place === "hero");
  const phone = proofs.find((proof) => proof.place === "hero-phone") ?? wide;
  const samples = proofs.filter((proof) => proof.place === "sample");
  const courses = catalog.list.data.items;
  const [coach] = catalog.teachers.data;
  return (
    <main>
      {wide && phone ? <ManuscriptHero wide={wide} phone={phone} /> : null}
      {samples.length ? <SamplesSection samples={samples} /> : null}
      <WriteSection />
      {desk ? <DeskSection banner={desk} /> : null}
      <ProgramsSection courses={courses.filter((course) => course.sessions > 0)} />
      {coach ? <CoachSection coach={coach} lectures={courses.filter((course) => course.sessions === 0)} /> : null}
    </main>
  );
}
