"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/** 가입 1걸음 — 어떻게 부를지와 어디서 농사 짓는지 (명세 01) */
export default function ProfileForm({
  defaultNickname,
  defaultRegion,
}: {
  defaultNickname: string;
  defaultRegion: string;
}) {
  const router = useRouter();
  const [nickname, setNickname] = useState(defaultNickname);
  const [region, setRegion] = useState(defaultRegion);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !nickname.trim()) return;
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, region }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "저장하지 못했어요.");

      router.push("/onboarding/farm");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div>
        <label htmlFor="nickname" className="label">
          어떻게 불러드릴까요?
        </label>
        <input
          id="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="예: 영자"
          className="field"
          autoComplete="nickname"
          required
        />
      </div>

      <div>
        <label htmlFor="region" className="label">
          어디에서 농사 지으세요?
        </label>
        <input
          id="region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="예: 충남 천안"
          className="field"
        />
        <p className="mt-2 text-base text-ink-700">
          자세한 주소는 받지 않아요. 시·군까지만 적어주세요.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-base text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !nickname.trim()}
        className="btn-primary"
      >
        {busy ? "저장하는 중..." : "다음"}
      </button>
    </form>
  );
}
