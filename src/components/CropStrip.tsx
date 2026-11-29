import Link from "next/link";
import { CropArt } from "@/components/art";
import { cropTint } from "@/lib/crops";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

/**
 * 내 작물 줄.
 * 피드 위에 가로로 늘어놓고, 누르면 그 작물의 일지로 들어간다.
 * 작물마다 제 색과 체크무늬를 두르고 있어 멀리서도 구분된다.
 */
export default function CropStrip({ crops }: { crops: Crop[] }) {
  if (crops.length === 0) return null;

  return (
    <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
      {crops.map((crop, i) => {
        const tint = cropTint(crop.crop_name);
        return (
          <li key={crop.id} className="shrink-0">
            <Link
              href={`/crop/${crop.id}`}
              className="flex w-[70px] flex-col items-center gap-1"
            >
              <span
                className={`gingham sticker ${i % 2 ? "tilt-b" : "tilt-a"} flex h-[64px] w-[64px] items-center justify-center ${tint.tile}`}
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
      })}
    </ul>
  );
}
