import type { AiAnswerPayload } from "@/lib/types";

const CONFIDENCE_LABEL: Record<string, string> = {
  high: "가능성 높음",
  medium: "가능성 있음",
  low: "가능성 낮음",
};

/**
 * 명세 6장 — AI 답변은 긴 문단으로 보여주지 않는다.
 * 요약 / 가능한 원인 / 확인할 것 / 오늘 할 일 / 전문가 안내 순서로 고정한다.
 * 칸마다 다른 색 조각을 붙여, 어디를 읽는지 색으로도 알 수 있게 한다.
 */
export default function AiAnswerView({ answer }: { answer: AiAnswerPayload }) {
  return (
    <div className="space-y-4">
      <p className="text-xl leading-relaxed font-semibold text-ink-900">
        {answer.summary}
      </p>

      {answer.possible_causes.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-ink-900">
            가능성이 높은 원인은
          </h3>
          <ul className="mt-2 space-y-2">
            {answer.possible_causes.map((cause, i) => (
              <li
                key={`${cause.name}-${i}`}
                className="flex items-center justify-between gap-3 bg-paper-200 px-4 py-3"
                style={{ borderRadius: "var(--radius-patch-sm)" }}
              >
                <span className="text-lg font-semibold">{cause.name}</span>
                <span className="shrink-0 text-sm text-ink-700">
                  {CONFIDENCE_LABEL[cause.confidence] ?? cause.confidence}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {answer.checks.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-ink-900">먼저 확인해보세요</h3>
          <ol className="mt-2 space-y-2">
            {answer.checks.map((check, i) => (
              <li key={i} className="flex gap-3 text-lg leading-relaxed">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mist-100 text-sm font-bold text-mist-600">
                  {i + 1}
                </span>
                <span>{check}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {answer.actions.length > 0 && (
        <section className="patch-moss p-4">
          <h3 className="text-lg font-bold text-moss-700">오늘 할 일</h3>
          <ul className="mt-2 space-y-2">
            {answer.actions.map((action, i) => (
              <li key={i} className="text-lg leading-relaxed text-ink-900">
                {action}
              </li>
            ))}
          </ul>
        </section>
      )}

      {answer.warning && (
        <section className="patch stitched p-4 text-clay-600">
          <h3 className="text-lg font-bold text-clay-600">
            이런 경우에는 전문가에게 물어보세요
          </h3>
          <p className="mt-1 text-lg leading-relaxed text-ink-700">
            {answer.warning}
          </p>
        </section>
      )}
    </div>
  );
}
