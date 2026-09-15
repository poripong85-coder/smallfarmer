"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AiAnswerView from "@/components/AiAnswerView";
import CropSelect from "@/components/CropSelect";
import PhotoPicker from "@/components/PhotoPicker";
import { track } from "@/lib/analytics";
import { uploadCropPhotos } from "@/lib/image";
import type { AiAnswerPayload, Crop } from "@/lib/types";

/**
 * 08 사진 질문 작성 + 09 AI 답변 (명세 05, 06).
 * STEP 1 사진 -> STEP 2 작물 -> STEP 3 질문.
 * 질문 없이 사진만 올리는 것도 된다.
 */
export default function QuestionForm({
  userId,
  crops,
  defaultCropId,
}: {
  userId: string;
  crops: Pick<Crop, "id" | "crop_name">[];
  defaultCropId: string | null;
}) {
  const router = useRouter();
  const [photos, setPhotos] = useState<File[]>([]);
  const [cropId, setCropId] = useState<string | null>(
    defaultCropId ?? crops[0]?.id ?? null,
  );
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [answer, setAnswer] = useState<AiAnswerPayload | null>(null);
  const [savedCropId, setSavedCropId] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy || photos.length === 0 || !cropId) return;
    setBusy(true);
    setError(null);

    try {
      const imageUrls = await uploadCropPhotos(photos, userId, cropId);
      track("photo_uploaded", { where: "question", count: imageUrls.length });

      const res = await fetch("/api/ai/crop-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cropId, imageUrls, question }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "답변을 가져오지 못했어요.");

      track("ai_question_created", { cropId });
      track("ai_answer_viewed", { entryId: data.entryId });

      setAnswer(data.answer as AiAnswerPayload);
      setSavedCropId(data.cropId as string);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  // 09 AI 답변 화면
  if (answer) {
    return (
      <div className="space-y-6">
        <AiAnswerView answer={answer} />

        <p className="rounded-2xl bg-soil-100 p-4 text-base text-soil-700">
          이 질문과 답변은 작물 기록에 저장했어요. 나중에 다시 볼 수 있어요.
        </p>

        <div className="grid gap-3">
          {savedCropId && (
            <Link href={`/crop/${savedCropId}`} className="btn-primary">
              작물 기록 보러 가기
            </Link>
          )}
          <Link href="/home" className="btn-secondary">
            홈으로
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-7">
      <div>
        <span className="label">1. 사진을 올려주세요</span>
        <PhotoPicker
          files={photos}
          onChange={setPhotos}
          max={2}
          label="📷 사진 찍기 / 앨범에서 고르기"
        />
      </div>

      {crops.length > 0 && (
        <fieldset>
          <legend className="label">2. 어떤 작물인가요?</legend>
          <CropSelect crops={crops} value={cropId} onChange={setCropId} />
        </fieldset>
      )}

      <div>
        <label htmlFor="question" className="label">
          3. 무엇이 궁금하세요?
        </label>
        <textarea
          id="question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          rows={3}
          placeholder="무엇이 궁금하세요?&#10;예: 잎이 노랗게 변했어요."
          className="field py-3"
        />
        <p className="mt-2 text-base text-soil-700">
          질문을 적지 않고 사진만 보내도 괜찮아요.
        </p>
      </div>

      {error && (
        <p role="alert" className="text-base text-red-600">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy || photos.length === 0 || !cropId}
        className="btn-primary"
      >
        {busy ? "살펴보는 중..." : "물어보기"}
      </button>

      {busy && (
        <p className="text-center text-lg text-soil-700">
          사진을 살펴보고 있어요. 잠시만 기다려주세요.
        </p>
      )}

      {photos.length === 0 && (
        <p className="text-center text-base text-soil-700">
          사진을 한 장 올리면 물어볼 수 있어요.
        </p>
      )}
    </form>
  );
}
