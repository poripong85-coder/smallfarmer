"use client";

import Link from "next/link";
import { useState } from "react";
import { CropArt } from "@/components/art";
import QuickRecord, { useLongPress } from "@/components/QuickRecord";
import { cropTint } from "@/lib/crops";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

/**
 * 내 작물 줄.
 * 누르면 그 작물의 일지로 가고, 길게 누르면 빠른 기록이 열린다.
 * 작물마다 제 색과 체크무늬를 두르고 있어 멀리서도 구분된다.
 */
export default function CropStrip({
  crops,
  quickRecord = false,
}: {
  crops: Crop[];
  /** 남의 농장에서는 빠른 기록을 쓰지 않는다 */
  quickRecord?: boolean;
}) {
  const [quickFor, setQuickFor] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  if (crops.length === 0) return null;

  return (
    <>
      <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
        {crops.map((crop, i) => (
          <StripItem
            key={crop.id}
            crop={crop}
            tilt={i % 2 ? "tilt-b" : "tilt-a"}
            onLongPress={
              quickRecord
                ? () => {
                    setQuickFor(crop.id);
                    setOpen(true);
                  }
                : undefined
            }
          />
        ))}
      </ul>

      {quickRecord && (
        <>
          <button
            type="button"
            onClick={() => {
              setQuickFor(null);
              setOpen(true);
            }}
            className="chip mt-3 w-full"
          >
            빠른 기록 — 물 줬어요 한 번에 남기기
          </button>

          <QuickRecord
            crops={crops}
            open={open}
            initialCropId={quickFor}
            onClose={() => setOpen(false)}
          />
        </>
      )}
    </>
  );
}

function StripItem({
  crop,
  tilt,
  onLongPress,
}: {
  crop: Crop;
  tilt: string;
  onLongPress?: () => void;
}) {
  const tint = cropTint(crop.crop_name);
  const press = useLongPress(onLongPress ?? (() => {}));
  const handlers = onLongPress ? press : {};

  return (
    <li className="shrink-0">
      <Link
        href={`/crop/${crop.id}`}
        className="flex w-[70px] flex-col items-center gap-1"
        style={{ touchAction: "manipulation" }}
        {...handlers}
      >
        <span
          className={`gingham sticker ${tilt} flex h-[64px] w-[64px] items-center justify-center ${tint.tile}`}
        >
          <CropArt name={crop.crop_name} className="h-11 w-11" />
        </span>
        <span className="w-full truncate text-center text-sm font-semibold text-ink-900">
          {crop.crop_name}
        </span>
        <span className="handwritten text-sm text-clay-600">
          {crop.status === "finished"
            ? "마침"
            : growingLabel(crop.planted_at).replace("심은 지 ", "")}
        </span>
      </Link>
    </li>
  );
}
