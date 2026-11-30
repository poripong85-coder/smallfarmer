"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import PhotoPicker from "@/components/PhotoPicker";
import { track } from "@/lib/analytics";
import { CROP_PRESETS } from "@/lib/crops";
import { CropArt } from "@/components/art";
import { uploadCropPhoto } from "@/lib/image";
import { todayInputValue } from "@/lib/dates";

/**
 * 03 작물 등록 (명세 03). 필수값은 작물명 하나.
 * 사진 / 심은 날짜 / 메모는 선택.
 */
export default function CropForm({
  userId,
  /** 온보딩에서는 등록 후 바로 첫 기록을 남기도록 작물 화면으로 보낸다. */
  nextHref = "/home",
}: {
  userId: string;
  nextHref?: string;
}) {
  const router = useRouter();
  const [cropName, setCropName] = useState("");
  const [custom, setCustom] = useState(false);
  const [plantedAt, setPlantedAt] = useState(todayInputValue());
  const [memo, setMemo] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function pickPreset(name: string) {
    setCustom(false);
    setCropName(name);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !cropName.trim()) return;
    setBusy(true);
    setError(null);

    try {
      // 사진은 작물을 만들기 전이라 cropId 가 없다. etc 폴더에 먼저 올린다.
      let coverImageUrl: string | null = null;
      if (photos[0]) {
        coverImageUrl = await uploadCropPhoto(photos[0], userId, null);
        track("photo_uploaded", { where: "crop_cover" });
      }

      const res = await fetch("/api/crops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropName: cropName.trim(),
          coverImageUrl,
          plantedAt: plantedAt || null,
          memo,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "작물을 등록하지 못했어요.");

      track("crop_created", { cropName: cropName.trim() });
      router.push(nextHref === "crop" ? `/crop/${data.crop.id}` : nextHref);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset>
        <legend className="label">어떤 작물인가요?</legend>
        <div className="grid grid-cols-3 gap-2">
          {CROP_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => pickPreset(preset.name)}
              aria-pressed={!custom && cropName === preset.name}
              className={`chip ${!custom && cropName === preset.name ? "chip-on" : ""}`}
            >
              <CropArt name={preset.name} className="h-5 w-5" />
              {preset.name}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setCustom(true);
              setCropName("");
            }}
            aria-pressed={custom}
            className={`chip ${custom ? "chip-on" : ""}`}
          >
            기타
          </button>
        </div>

        {custom && (
          <input
            value={cropName}
            onChange={(e) => setCropName(e.target.value)}
            placeholder="작물 이름을 적어주세요"
            className="field mt-3"
            aria-label="작물 이름"
            autoFocus
          />
        )}
      </fieldset>

      <div>
        <span className="label">사진 (선택)</span>
        <PhotoPicker files={photos} onChange={setPhotos} max={1} />
      </div>

      <div>
        <label htmlFor="planted-at" className="label">
          심은 날 (선택)
        </label>
        <input
          id="planted-at"
          type="date"
          value={plantedAt}
          onChange={(e) => setPlantedAt(e.target.value)}
          className="field"
        />
      </div>

      <div>
        <label htmlFor="memo" className="label">
          메모 (선택)
        </label>
        <textarea
          id="memo"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={3}
          placeholder="예: 모종 10포기 심음"
          className="field py-3"
        />
      </div>

      {error && (
        <p role="alert" className="text-base text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || !cropName.trim()}
        className="btn-primary"
      >
        {busy ? "등록하는 중..." : "작물 등록하기"}
      </button>
    </form>
  );
}
