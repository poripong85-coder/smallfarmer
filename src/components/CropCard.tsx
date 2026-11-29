import Link from "next/link";
import { cropTint } from "@/lib/crops";
import { CropArt } from "@/components/art";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

/**
 * 명세 07장 — 작물 한 칸.
 * 수채화 조각에 박음질을 두르고, 작물마다 다른 색을 입힌다.
 */
export default function CropCard({ crop }: { crop: Crop }) {
  const tint = cropTint(crop.crop_name);
  const finished = crop.status === "finished";

  return (
    <Link
      href={`/crop/${crop.id}`}
      // 오려낸 스티커처럼. 농사를 마친 작물은 채도만 낮춰 한 걸음 물러나게 둔다.
      className={`sticker penciled ${tint.wash} flex min-h-[80px] items-center gap-4 p-3.5 ${tint.line} ${
        finished ? "saturate-50" : ""
      }`}
    >
      {crop.cover_image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={crop.cover_image_url}
          alt=""
          className="h-[60px] w-[60px] shrink-0 rounded-[0.9rem_1.05rem_0.95rem_1rem] object-cover"
        />
      ) : (
        <span
          className={`gingham flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[0.9rem_1.05rem_0.95rem_1rem] ${tint.tile}`}
        >
          <CropArt name={crop.crop_name} className="h-10 w-10" />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold text-ink-900">
          {crop.crop_name}
        </span>
        <span className="handwritten block text-base text-clay-600">
          {finished ? "농사 마침" : growingLabel(crop.planted_at)}
        </span>
      </span>

      <span aria-hidden className="pr-1 text-xl text-paper-300">
        ›
      </span>
    </Link>
  );
}
