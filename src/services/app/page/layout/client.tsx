"use client";

import { usePathname } from "next/navigation";
import { useUser, type User } from "@/services/app/state/user";
import { SiteFooter } from "@/services/app/_components/site-footer";
import { hidesTabs, SiteHeader, SiteTabs } from "@/services/app/_components/site-header";

/**
 * 수강생 화면의 껍데기. 서버가 받은 기본 회원 정보를 첫 상태로 넣고 머리, 바닥, 아래 탭을 그린다.
 * 회원 상태는 여기서 구독하지 않는다. 필요한 화면이 직접 읽는다.
 */
export function AppLayoutClient({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: User | null;
}) {
  // null 도 "로그인하지 않음"으로 확인된 값이다. hydrate(null) 로 건너뛰지 않는다.
  useUser.hydrate({ me: { data: initialUser } });
  // 넘어간 화면은 숨은 채로 DOM 에 남으므로 CSS 의 :has 로 지금 화면을 가리지 않는다.
  const path = usePathname();
  return (
    <div className="fc" data-tabs={hidesTabs(path) ? "off" : undefined}>
      <SiteHeader />
      {children}
      <SiteFooter />
      <SiteTabs />
    </div>
  );
}
