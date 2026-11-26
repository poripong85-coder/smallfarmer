import Link from "next/link";
import { cropEmoji, cropTint } from "@/lib/crops";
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
      // 농사를 마친 작물은 번지는 가장자리를 빼고 한 걸음 물러나 보이게 한다.
      // (흐리게만 하면 번진 가장자리까지 같이 흐려져 흙 위에서 탁해진다)
      className={`patch ${finished ? "saturate-50" : "fuzzy"} ${tint.stitch} ${tint.wash} flex min-h-[88px] items-center gap-4 p-4 ${tint.line}`}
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
          aria-hidden
          className={`flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-[0.9rem_1.05rem_0.95rem_1rem] text-[28px] ${tint.tile}`}
        >
          {cropEmoji(crop.crop_name)}
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-xl font-bold text-ink-900">
          {crop.crop_name}
        </span>
        <span className="block text-lg text-ink-700">
          {finished ? "농사 마침" : growingLabel(crop.planted_at)}
        </span>
      </span>

      <span aria-hidden className="pr-1 text-2xl text-paper-300">
        ›
      </span>
    </Link>
  );
}
