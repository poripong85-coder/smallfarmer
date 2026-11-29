import Link from "next/link";
import AiAnswerView from "@/components/AiAnswerView";
import ReactionButton from "@/components/ReactionButton";
import { formatDayLabel } from "@/lib/dates";
import { cropTint } from "@/lib/crops";
import { CropArt, WorkArt } from "@/components/art";
import { workTypeLabel, type EntryWithDetails } from "@/lib/types";

/**
 * 기록 한 칸. 작물 타임라인(명세 08)과 농사 이야기 피드(명세 10)에서 함께 쓴다.
 * 기록과 자랑을 같은 데이터로 처리하기 때문에 컴포넌트도 하나다.
 *
 * 공책에 사진을 붙이고 날짜를 적어둔 쪽처럼 보이게 한다.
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
    <article className="patch penciled p-5">
      <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
        <span className="tag bg-paper-200 text-ink-700">
          {formatDayLabel(entry.created_at)}
        </span>

        {showAuthor && entry.author?.nickname && (
          <span className="text-base text-ink-700">
            {entry.author.nickname}님
          </span>
        )}

        {showCrop && entry.crop && (
          <Link
            href={`/crop/${entry.crop.id}`}
            className={`tag ${tint?.tile ?? "bg-moss-100 text-moss-700"}`}
          >
            <CropArt name={entry.crop.crop_name} className="h-4 w-4" />
            {entry.crop.crop_name}
          </Link>
        )}

        {entry.visibility === "public" && !showAuthor && (
          <span className="tag bg-bloom-100 text-bloom-600">공개</span>
        )}
      </header>

      {work && (
        <p className="mt-2.5 flex items-center gap-1.5 text-lg font-semibold text-ink-900">
          <WorkArt type={entry.work_type ?? ""} className="h-6 w-6" />
          {work}
        </p>
      )}

      {entry.images.length > 0 && (
        <ul
          className={`mt-3 grid gap-2 ${
            entry.images.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {entry.images.map((image) => (
            <li key={image.id}>
              {/* Supabase Storage 공개 URL — 최적화 없이 그대로 띄운다 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.image_url}
                alt="농사 기록 사진"
                loading="lazy"
                className="w-full rounded-[0.9rem_1.05rem_0.95rem_1rem] object-cover"
              />
            </li>
          ))}
        </ul>
      )}

      {entry.content && (
        <p className="mt-3 text-lg leading-relaxed whitespace-pre-wrap text-ink-900">
          {entry.content}
        </p>
      )}

      {entry.ai_answer && (
        <div className="patch-mist mt-4 p-4">
          <p className="mb-3 text-base font-bold text-mist-600">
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
