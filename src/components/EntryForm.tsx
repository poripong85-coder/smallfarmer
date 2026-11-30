"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import CropSelect from "@/components/CropSelect";
import PhotoPicker from "@/components/PhotoPicker";
import { track } from "@/lib/analytics";
import { todayInputValue } from "@/lib/dates";
import { uploadCropPhotos } from "@/lib/image";
import { WORK_TYPES, type Crop, type WorkType } from "@/lib/types";
import { WorkArt } from "@/components/art";
import PlantReply from "@/components/PlantReply";

/**
 * 07 농사 기록 작성 (명세 04).
 * 사진 또는 내용 중 하나만 있으면 저장된다. 나머지는 전부 선택.
 */
export default function EntryForm({
  userId,
  crops,
  defaultCropId,
}: {
  userId: string;
  crops: Pick<Crop, "id" | "crop_name">[];
  defaultCropId: string | null;
}) {
  const router = useRouter();
  const [cropId, setCropId] = useState<string | null>(
    defaultCropId ?? crops[0]?.id ?? null,
  );
  const [photos, setPhotos] = useState<File[]>([]);
  const [content, setContent] = useState("");
  const [workType, setWorkType] = useState<WorkType | null>(null);
  const [date, setDate] = useState(todayInputValue());
  const [isPublic, setIsPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 저장한 뒤 친구가 답할 자리
  const [saved, setSaved] = useState<{ cropId: string; entryId: string } | null>(
    null,
  );

  const canSubmit =
    photos.length > 0 || content.trim().length > 0 || workType !== null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || !canSubmit) return;
    setBusy(true);
    setError(null);

    try {
      let imageUrls: string[] = [];
      if (photos.length > 0) {
        imageUrls = await uploadCropPhotos(photos, userId, cropId);
        track("photo_uploaded", { where: "entry", count: photos.length });
      }

      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropId,
          content,
          workType,
          imageUrls,
          date,
          visibility: isPublic ? "public" : "private",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "기록을 저장하지 못했어요.");

      track("entry_created", { workType, hasPhoto: imageUrls.length > 0 });
      if (isPublic) track("entry_public_enabled", { entryId: data.entry.id });

      router.refresh();

      // 작물이 있으면 그 친구가 답하도록 두고, 없으면 바로 돌아간다.
      if (cropId) {
        setSaved({ cropId, entryId: data.entry.id });
        setBusy(false);
      } else {
        router.push("/home");
      }
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <PlantReply
        cropId={saved.cropId}
        entryId={saved.entryId}
        onDone={() => router.push(`/crop/${saved.cropId}`)}
      />
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {crops.length > 1 && (
        <fieldset>
          <legend className="label">어떤 작물인가요?</legend>
          <CropSelect crops={crops} value={cropId} onChange={setCropId} />
        </fieldset>
      )}

      <div>
        <span className="label">사진</span>
        <PhotoPicker files={photos} onChange={setPhotos} max={3} />
      </div>

      <div>
        <label htmlFor="content" className="label">
          한 줄 메모
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="예: 배추 모종 심음. 비가 조금 왔다."
          className="field py-3"
        />
      </div>

      <fieldset>
        <legend className="label">오늘 한 일 (선택)</legend>
        <div className="grid grid-cols-2 gap-2">
          {WORK_TYPES.map((work) => (
            <button
              key={work.value}
              type="button"
              onClick={() =>
                setWorkType(workType === work.value ? null : work.value)
              }
              aria-pressed={workType === work.value}
              className={`chip ${workType === work.value ? "chip-on" : ""}`}
            >
              <WorkArt type={work.value} className="h-5 w-5" />
              {work.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="date" className="label">
          날짜
        </label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="field"
        />
      </div>

      {/* 명세 10장 — 기록과 자랑을 같은 데이터로 처리한다 */}
      <label className="patch-bloom flex min-h-[58px] cursor-pointer items-center justify-between gap-4 px-4">
        <span className="relative z-10 text-lg font-semibold text-ink-900">
          다른 사람에게도 보여주기
        </span>
        <input
          type="checkbox"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="relative z-10 h-7 w-7 accent-bloom-600"
        />
      </label>

      {error && (
        <p role="alert" className="text-base text-red-600">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy || !canSubmit} className="btn-primary">
        {busy ? "저장하는 중..." : "기록 저장하기"}
      </button>

      {!canSubmit && (
        <p className="text-center text-base text-ink-700">
          사진 한 장, 또는 오늘 한 일만 골라도 저장할 수 있어요.
        </p>
      )}
    </form>
  );
}
