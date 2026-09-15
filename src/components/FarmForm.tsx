"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { track } from "@/lib/analytics";
import { FARM_TYPES, type FarmType } from "@/lib/types";

/** 02 Onboarding — 농장 만들기 (명세 02) */
export default function FarmForm({
  defaultNickname,
}: {
  defaultNickname: string;
}) {
  const router = useRouter();
  const [nickname, setNickname] = useState(defaultNickname);
  const [name, setName] = useState("");
  const [region, setRegion] = useState("");
  const [farmType, setFarmType] = useState<FarmType>("텃밭");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);

    try {
      const res = await fetch("/api/farms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, region, farmType, nickname }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "농장을 만들지 못했어요.");

      track("farm_created", { farmType });
      router.push("/onboarding/crop");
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
        />
      </div>

      <div>
        <label htmlFor="farm-name" className="label">
          농장 이름
        </label>
        <input
          id="farm-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 엄마네 밭"
          className="field"
          required
        />
      </div>

      <div>
        <label htmlFor="region" className="label">
          농사 지역
        </label>
        <input
          id="region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          placeholder="예: 충남 천안"
          className="field"
        />
        <p className="mt-2 text-base text-soil-700">
          자세한 주소는 받지 않아요. 시·군까지만 적어주세요.
        </p>
      </div>

      <fieldset>
        <legend className="label">농장 형태</legend>
        <div className="grid grid-cols-3 gap-2">
          {FARM_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFarmType(type)}
              aria-pressed={farmType === type}
              className={`chip ${farmType === type ? "chip-on" : ""}`}
            >
              {type}
            </button>
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="text-base text-red-600">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy || !name.trim()} className="btn-primary">
        {busy ? "만드는 중..." : "다음"}
      </button>
    </form>
  );
}
