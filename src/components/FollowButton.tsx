"use client";

import { useState } from "react";
import { track } from "@/lib/analytics";

/** 농장 하나를 팔로우하거나 그만둔다. */
export default function FollowButton({
  farmerId,
  initialFollowing,
  className = "",
}: {
  farmerId: string;
  initialFollowing: boolean;
  className?: string;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (busy) return;
    setBusy(true);

    const next = !following;
    // 먼저 화면을 바꾸고, 실패하면 되돌린다.
    setFollowing(next);

    try {
      const res = await fetch(`/api/farmers/${farmerId}/follow`, {
        method: next ? "POST" : "DELETE",
      });
      if (!res.ok) throw new Error();
      if (next) track("farm_followed", { farmerId });
    } catch {
      setFollowing(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={following}
      className={`chip min-h-[42px] px-4 ${following ? "chip-on" : ""} ${className}`}
    >
      {following ? "팔로잉" : "+ 팔로우"}
    </button>
  );
}
