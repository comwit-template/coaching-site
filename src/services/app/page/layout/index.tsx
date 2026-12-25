import { connection } from "next/server";
import { sampleCourse } from "@/lib/course-mode";
import { user } from "@/services/app/state/source";
import { AppLayoutClient } from "./client";

/**
 * Await basic user data below the parent App Router Suspense(fallback=null).
 * Read the installed authentication session through getMe (the sample returns its sample visitor).
 * Load separate member/business tables lazily through separate queries, without awaiting them here.
 */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 견본에는 세션이 없어 화면이 빌드 때 만들어지는데, 그러면 본문이 빠진 HTML 이 나간다.
  // 실제 사이트처럼 요청 때 그려 첫 응답에 원고와 글이 들어가게 한다.
  if (sampleCourse) await connection();
  const initialUser = await user.getMe();
  return <AppLayoutClient initialUser={initialUser}>{children}</AppLayoutClient>;
}
