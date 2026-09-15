"use client";

import { cropEmoji } from "@/lib/crops";
import type { Crop } from "@/lib/types";

/** 작물 선택 — 명세 05 STEP 2 */
export default function CropSelect({
  crops,
  value,
  onChange,
}: {
  crops: Pick<Crop, "id" | "crop_name">[];
  value: string | null;
  onChange: (cropId: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {crops.map((crop) => (
        <button
          key={crop.id}
          type="button"
          onClick={() => onChange(crop.id)}
          aria-pressed={value === crop.id}
          className={`chip ${value === crop.id ? "chip-on" : ""}`}
        >
          <span aria-hidden>{cropEmoji(crop.crop_name)}</span>
          {crop.crop_name}
        </button>
      ))}
    </div>
  );
}
