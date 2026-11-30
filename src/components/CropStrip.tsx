"use client";

import Link from "next/link";
import { useState } from "react";
import PlantArt from "@/components/PlantArt";
import { characterOf } from "@/lib/characters";
import QuickRecord, { useLongPress } from "@/components/QuickRecord";
import { cropTint } from "@/lib/crops";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";
import type { Health, Stage } from "@/lib/growth";

/**
 * 내 작물 줄.
 * 누르면 그 작물의 일지로 가고, 길게 누르면 빠른 기록이 열린다.
 * 작물마다 제 색과 체크무늬를 두르고 있어 멀리서도 구분된다.
 */
/** 작물마다 지금 어느 단계이고 얼마나 목마른지 */
export type CropState = Record<string, { stage: Stage; health: Health }>;

export default function CropStrip({
  crops,
  quickRecord = false,
  states,
}: {
  crops: Crop[];
  /** 남의 농장에서는 빠른 기록을 쓰지 않는다 */
  quickRecord?: boolean;
  states?: CropState;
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
            state={states?.[crop.id]}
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
  state,
  onLongPress,
}: {
  crop: Crop;
  tilt: string;
  state?: { stage: Stage; health: Health };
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
          <PlantArt
            stage={state?.stage ?? "seed"}
            health={state?.health ?? "fresh"}
            cropName={crop.crop_name}
            character={characterOf(crop.crop_name)}
            className="h-[52px] w-[52px]"
          />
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
