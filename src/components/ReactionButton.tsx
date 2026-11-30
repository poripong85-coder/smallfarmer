"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";
import { Heart } from "@/components/art";

/** 명세 10장 — 댓글은 없고 반응만. 문구는 '잘 키우셨어요'. */
export default function ReactionButton({
  entryId,
  initialCount,
  initialReacted,
}: {
  entryId: string;
  initialCount: number;
  initialReacted: boolean;
}) {
  const [count, setCount] = useState(initialCount);
  const [reacted, setReacted] = useState(initialReacted);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);

    const next = !reacted;
    // 먼저 화면을 바꾸고, 실패하면 되돌린다.
    setReacted(next);
    setCount((c) => c + (next ? 1 : -1));

    try {
      const res = await fetch(`/api/entries/${entryId}/reaction`, {
        method: next ? "POST" : "DELETE",
      });
      if (!res.ok) throw new Error();
      if (next) track("feed_reaction_created", { entryId });
    } catch {
      setReacted(!next);
      setCount((c) => c + (next ? -1 : 1));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={reacted}
      className={`chip min-h-[48px] px-4 ${reacted ? "chip-on" : ""}`}
      style={
        reacted
          ? {
              backgroundColor: "var(--color-bloom-100)",
              color: "var(--color-bloom-600)",
              boxShadow: "inset 0 0 0 2px var(--color-bloom-400)",
            }
          : undefined
      }
    >
      <Heart className="h-5 w-5" />
      <span>잘 키우셨어요</span>
      {count > 0 && <span className="tabular-nums">{count}</span>}
    </button>
  );
}
