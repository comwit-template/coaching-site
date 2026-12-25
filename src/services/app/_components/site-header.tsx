"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileTextIcon, HomeIcon, ListIcon, PenLineIcon, UserRoundIcon } from "lucide-react";
import { siteInfo } from "@/lib/site-info";
import { sampleCourse } from "@/lib/course-mode";
import { siteText } from "@/lib/ui-text";
import { useUser } from "@/services/app/state/user";

const text = siteText.pages;
const menu = [
  { href: "/send", label: text.send },
  { href: "/samples", label: text.samples },
  { href: "/courses", label: text.courses },
  { href: "/lectures", label: text.lectures },
  { href: "/coach", label: text.coach },
  { href: "/manuscripts", label: text.manuscripts },
];
const tabs = [
  { href: "/", label: text.home, icon: HomeIcon },
  { href: "/send", label: "보내기", icon: PenLineIcon },
  { href: "/manuscripts", label: text.manuscripts, icon: FileTextIcon },
  { href: "/courses", label: "과정", icon: ListIcon },
  { href: "/coach", label: text.coach, icon: UserRoundIcon },
];
/** 강의실(/learn/…)은 「짧은 강의」, 내 과정은 「내 원고」에 속한다. */
const current = (path: string, href: string) =>
  path === href ||
  (href !== "/" && path.startsWith(`${href}/`)) ||
  (href === "/lectures" && path.startsWith("/learn/")) ||
  (href === "/manuscripts" && path.startsWith("/account"))
    ? ("page" as const)
    : undefined;

/** 위쪽 메뉴. 첫 화면에서는 원고지 여백의 메모가 메뉴를 맡아 그리지 않는다. */
export function SiteHeader() {
  const me = useUser((state) => state.me.data);
  const path = usePathname();
  if (path === "/") return null;
  return (
    <header className="fc-header">
      <div className="fc-wrap">
        <Link href="/" className="imprint" aria-label={`${siteInfo.name} 홈`}>
          {siteInfo.name}
        </Link>
        <nav aria-label="주요 메뉴">
          {menu.map((item) => (
            <Link key={item.href} href={item.href} aria-current={current(path, item.href)}>
              {item.label}
            </Link>
          ))}
          {sampleCourse ? null : <Link href={me ? "/account" : "/login"}>{me ? text.account : text.login}</Link>}
        </nav>
        {sampleCourse ? null : (
          <Link href={me ? "/account" : "/login"} className="fc-header-aside">
            {me ? text.account : text.login}
          </Link>
        )}
      </div>
    </header>
  );
}

/** 신청 화면에서는 아래 탭을 뺀다. */
export const hidesTabs = (path: string) => path.startsWith("/checkout");

/** 휴대폰 아래 탭. */
export function SiteTabs() {
  const path = usePathname();
  if (hidesTabs(path)) return null;
  return (
    <nav className="fc-tabs" aria-label="아래쪽 탭">
      {tabs.map((item) => (
        <Link key={item.href} href={item.href} aria-current={current(path, item.href)}>
          <item.icon aria-hidden="true" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
