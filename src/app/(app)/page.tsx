import { Suspense } from "react";
import Home from "@/services/app/page/home";

export default function Page() {
  return (
    <Suspense fallback={<div className="hero" aria-busy="true" />}>
      <Home />
    </Suspense>
  );
}
