import Link from "next/link";
import AiAnswerView from "@/components/AiAnswerView";
import ReactionButton from "@/components/ReactionButton";
import { CropArt, WorkArt } from "@/components/art";
import { formatDayLabel } from "@/lib/dates";
import { cropTint } from "@/lib/crops";
import { workTypeLabel, type EntryWithDetails } from "@/lib/types";

/**
 * 일지 한 쪽.
 *
 * 공책을 흉내낸다. 왼쪽에 붉은 여백선을 긋고, 글은 줄 위에 앉히고,
 * 날짜는 손으로 적은 것처럼 둔다. 사진은 테이프로 붙인다.
 * 작물 타임라인(명세 08)과 친구농장(명세 10)에서 함께 쓴다.
 */
export default function EntryCard({
  entry,
  showAuthor = false,
  showCrop = false,
  showReaction = false,
}: {
  entry: EntryWithDetails;
  showAuthor?: boolean;
  showCrop?: boolean;
  showReaction?: boolean;
}) {
  const work = workTypeLabel(entry.work_type);
  const tint = entry.crop ? cropTint(entry.crop.crop_name) : null;

  return (
    <article className="patch penciled margin-rule py-4 pr-5 pl-[3.1rem]">
      <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="handwritten text-lg text-clay-600">
          {formatDayLabel(entry.created_at)}
        </span>

        {showAuthor && entry.author?.nickname && (
          <span className="text-sm text-ink-700">{entry.author.nickname}님</span>
        )}

        {showCrop && entry.crop && (
          <Link
            href={`/crop/${entry.crop.id}`}
            className={`tag ${tint?.tile ?? "bg-moss-100 text-moss-700"}`}
          >
            <CropArt name={entry.crop.crop_name} className="h-3.5 w-3.5" />
            {entry.crop.crop_name}
          </Link>
        )}

        {entry.visibility === "public" && !showAuthor && (
          <span className="tag bg-bloom-100 text-bloom-600">공개</span>
        )}
      </header>

      {work && (
        <p className="mt-1.5 flex items-center gap-1.5 text-base font-semibold text-ink-900">
          <WorkArt type={entry.work_type ?? ""} className="h-5 w-5" />
          {work}
        </p>
      )}

      {entry.images.length > 0 && (
        <ul
          className={`mt-4 grid gap-3 ${
            entry.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {entry.images.map((image, i) => (
            <li key={image.id} className={`tape ${i % 2 ? "tilt-b" : "tilt-a"}`}>
              {/* Supabase Storage 공개 URL — 최적화 없이 그대로 띄운다 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.image_url}
                alt="농사 기록 사진"
                loading="lazy"
                className="w-full rounded-[0.5rem] border-4 border-paper-50 object-cover shadow-sm"
              />
            </li>
          ))}
        </ul>
      )}

      {entry.content && (
        <p className="ruled mt-3 whitespace-pre-wrap text-ink-900">
          {entry.content}
        </p>
      )}

      {entry.ai_answer && (
        <div className="patch-mist mt-4 p-4">
          <p className="mb-3 text-sm font-bold text-mist-600">
            작은 농사 도우미 답변
          </p>
          <AiAnswerView
            answer={{
              summary: entry.ai_answer.summary,
              possible_causes: entry.ai_answer.possible_causes ?? [],
              checks: entry.ai_answer.checks ?? [],
              actions: entry.ai_answer.actions ?? [],
              warning: entry.ai_answer.warning ?? "",
            }}
          />
        </div>
      )}

      {showReaction && (
        <footer className="mt-4">
          <ReactionButton
            entryId={entry.id}
            initialCount={entry.reaction_count}
            initialReacted={entry.reacted_by_me}
          />
        </footer>
      )}
    </article>
  );
}
