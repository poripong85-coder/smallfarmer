"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CropArt, WorkArt } from "@/components/art";
import { track } from "@/lib/analytics";
import { cropTint } from "@/lib/crops";
import type { Crop, WorkType } from "@/lib/types";

/** 빠르게 남기는 일은 몇 가지뿐이다. 자주 하는 것만 올려둔다. */
const QUICK: { value: WorkType; label: string }[] = [
  { value: "watered", label: "물 줬어요" },
  { value: "fertilized", label: "비료 줬어요" },
  { value: "pruned", label: "가지쳤어요" },
  { value: "flowered", label: "꽃이 폈어요" },
  { value: "fruited", label: "열매가 열렸어요" },
  { value: "harvested", label: "수확했어요" },
];

/**
 * 빠른 기록.
 *
 * 기록이 끊기는 건 쓸 말이 없어서가 아니라 화면을 몇 번 넘겨야 해서다.
 * 여기서는 작물을 고르고 한 번 더 누르면 끝난다. 사진도 글도 없이.
 *
 * 작물 줄을 길게 눌러도 열리고, 버튼으로도 열린다.
 * 길게 누르기만 두면 그걸 모르는 사람은 영영 못 쓴다.
 */
export default function QuickRecord({
  crops,
  open,
  initialCropId,
  onClose,
}: {
  crops: Crop[];
  open: boolean;
  initialCropId: string | null;
  onClose: () => void;
}) {
  const router = useRouter();
  const [cropId, setCropId] = useState<string | null>(initialCropId);
  const [busy, setBusy] = useState<WorkType | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const chosen = cropId ?? initialCropId ?? crops[0]?.id ?? null;

  if (!open) return null;

  async function save(work: WorkType, label: string) {
    if (busy || !chosen) return;
    setBusy(work);
    setError(null);

    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cropId: chosen, workType: work }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "남기지 못했어요.");

      track("entry_created", { workType: work, quick: true });
      setDone(label);
      router.refresh();

      // 남겼다는 것만 잠깐 보여주고 닫는다.
      window.setTimeout(() => {
        setDone(null);
        onClose();
      }, 1100);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/25"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="빠른 기록"
        onClick={(e) => e.stopPropagation()}
        className="patch penciled w-full max-w-lg p-5 pb-7"
        style={{
          borderRadius: "1.4rem 1.6rem 0 0",
          paddingBottom: "calc(1.75rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-paper-300" />

        {done ? (
          <p className="py-6 text-center text-lg font-bold text-moss-700">
            {done} — 일지에 남겼어요.
          </p>
        ) : (
          <>
            <h2 className="mb-3 text-lg font-bold text-ink-900">빠른 기록</h2>

            {crops.length > 1 && (
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {crops.map((crop) => {
                  const tint = cropTint(crop.crop_name);
                  const on = crop.id === chosen;
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => setCropId(crop.id)}
                      aria-pressed={on}
                      className={`chip shrink-0 ${on ? "chip-on" : ""}`}
                    >
                      <span
                        className={`gingham flex h-6 w-6 items-center justify-center rounded-md ${tint.tile}`}
                      >
                        <CropArt name={crop.crop_name} className="h-4 w-4" />
                      </span>
                      {crop.crop_name}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {QUICK.map((work) => (
                <button
                  key={work.value}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => save(work.value, work.label)}
                  className="chip justify-start"
                >
                  <WorkArt type={work.value} className="h-5 w-5" />
                  {busy === work.value ? "남기는 중..." : work.label}
                </button>
              ))}
            </div>

            {error && (
              <p role="alert" className="mt-3 text-base text-red-600">
                {error}
              </p>
            )}

            <button type="button" onClick={onClose} className="btn-secondary mt-4">
              닫기
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/** 작물 줄을 길게 누르면 빠른 기록이 열린다. */
export function useLongPress(onLongPress: () => void, ms = 450) {
  const timer = useRef<number | null>(null);
  const fired = useRef(false);

  function clear() {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }

  return {
    onPointerDown() {
      fired.current = false;
      clear();
      timer.current = window.setTimeout(() => {
        fired.current = true;
        onLongPress();
      }, ms);
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onContextMenu(e: React.MouseEvent) {
      // 길게 누르면 브라우저가 띄우는 메뉴가 먼저 뜨는 걸 막는다.
      e.preventDefault();
      clear();
      if (!fired.current) onLongPress();
    },
    onClickCapture(e: React.MouseEvent) {
      // 길게 눌러 열었으면 작물 화면으로 넘어가지 않는다.
      if (fired.current) {
        e.preventDefault();
        e.stopPropagation();
        fired.current = false;
      }
    },
  };
}
