"use client";

import { useEffect, useState } from "react";
import { readDraft, saveDraft } from "@/lib/manuscript/writing";

/** 쓰던 문단. 첫 화면과 보내기 화면이 같은 원고를 이어 쓴다. */
export function useDraft() {
  const [body, setBody] = useState("");
  useEffect(() => {
    // 서버가 그린 빈 원고지를 먼저 보여 주고, 쓰던 글이 있으면 채운다.
    // 다른 화면에 다녀오면 다시 불리므로 거기서 고친 글도 여기에 맞는다.
    setBody(readDraft());
  }, []);
  return [
    body,
    (next: string) => {
      setBody(next);
      saveDraft(next);
    },
  ] as const;
}
