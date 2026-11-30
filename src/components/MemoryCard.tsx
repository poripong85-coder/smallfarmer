import Link from "next/link";
import { CropArt } from "@/components/art";
import { cropTint } from "@/lib/crops";
import { formatDate } from "@/lib/dates";
import { workTypeLabel } from "@/lib/types";
import type { Memory } from "@/lib/memory";

/**
 * 지난 기록 한 쪽.
 * 오래 적어둘수록 돌려줄 것이 많아진다는 걸 보여주는 자리다.
 */
export default function MemoryCard({ memory }: { memory: Memory }) {
  const { label, entry } = memory;
  const tint = entry.crop ? cropTint(entry.crop.crop_name) : null;
  const work = workTypeLabel(entry.work_type);
  const photo = entry.images[0];

  return (
    <Link
      href={entry.crop ? `/crop/${entry.crop.id}` : "/journal"}
      className="patch penciled tape block p-4"
    >
      <p className="handwritten text-lg text-clay-600">
        {label} · {formatDate(entry.created_at)}
      </p>

      <div className="mt-2 flex items-center gap-3">
        {entry.crop && (
          <span
            className={`gingham sticker tilt-a flex h-11 w-11 shrink-0 items-center justify-center ${tint?.tile ?? ""}`}
          >
            <CropArt name={entry.crop.crop_name} className="h-7 w-7" />
          </span>
        )}

        <p className="min-w-0 flex-1 text-base text-ink-900">
          {entry.crop && (
            <span className="font-bold">{entry.crop.crop_name} </span>
          )}
          {entry.content
            ? entry.content.length > 40
              ? `${entry.content.slice(0, 40)}…`
              : entry.content
            : (work ?? "기록을 남기셨어요.")}
        </p>

        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photo.image_url}
            alt=""
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-[0.5rem] border-4 border-paper-50 object-cover"
          />
        )}
      </div>
    </Link>
  );
}
