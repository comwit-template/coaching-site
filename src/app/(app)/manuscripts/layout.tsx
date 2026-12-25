import { VisitorOnly } from "@/services/app/_components/visitor-only";

// 견본에서는 보낸 원고가 방문자의 브라우저에만 있어 브라우저에서만 그린다.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <VisitorOnly>{children}</VisitorOnly>;
}
