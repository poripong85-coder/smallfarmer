import PlantArt from "@/components/PlantArt";
import { characterOf } from "@/lib/characters";
import { greeting } from "@/lib/voice";
import type { Vitality } from "@/lib/growth";

/**
 * 친구가 사는 자리.
 *
 * 말풍선 하나, 식물 하나, 그리고 다음 단계까지 얼마나 남았는지.
 * 물이 급하면 말풍선이 먼저 눈에 들어오게 색을 바꾼다.
 */
export default function PlantPanel({
  cropName,
  vitality,
  className = "",
}: {
  cropName: string;
  vitality: Vitality;
  className?: string;
}) {
  const character = characterOf(cropName);
  const { healthInfo } = vitality;
  const line = greeting(cropName, healthInfo.health, vitality.stage);

  return (
    <section
      className={`patch penciled overflow-hidden p-5 ${className}`}
      aria-label={`${cropName} 친구`}
    >
      {/* 말풍선 */}
      <div
        className={`relative mx-auto max-w-[19rem] px-4 py-3 text-center ${
          line.urgent ? "bg-clay-100 text-clay-600" : "bg-paper-200 text-ink-900"
        }`}
        style={{ borderRadius: "var(--radius-patch-sm)" }}
      >
        <p className="text-base font-semibold">{line.text}</p>
        <span
          aria-hidden
          className={`absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 ${
            line.urgent ? "bg-clay-100" : "bg-paper-200"
          }`}
        />
      </div>

      <div className="mt-4 flex justify-center">
        <PlantArt
          stage={vitality.stage}
          health={healthInfo.health}
          cropName={cropName}
          character={character}
          className="h-44 w-44"
        />
      </div>

      <div className="mt-2 text-center">
        <p className="text-base font-bold text-ink-900">
          {vitality.stageLabel}
          <span className="ml-2 font-normal text-ink-700">
            {healthInfo.label}
          </span>
        </p>
        {healthInfo.daysSinceWater !== null && (
          <p className="handwritten text-base text-clay-600">
            물 준 지 {healthInfo.daysSinceWater}일
          </p>
        )}
      </div>

      {/* 다음 단계까지 */}
      {vitality.next ? (
        <div className="mt-4">
          <div className="flex items-baseline justify-between text-sm text-ink-700">
            <span>다음은 {vitality.next.label}</span>
            <span className="handwritten text-base text-clay-600">
              기록 {vitality.toNext}개
            </span>
          </div>
          <div
            className="mt-1.5 h-2.5 w-full overflow-hidden bg-paper-300"
            style={{ borderRadius: "999px" }}
            role="progressbar"
            aria-valuenow={Math.round(vitality.progress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${vitality.next.label}까지`}
          >
            <div
              className="gingham h-full bg-moss-400 text-moss-700"
              style={{ width: `${Math.max(4, vitality.progress * 100)}%` }}
            />
          </div>
        </div>
      ) : (
        <p className="mt-4 text-center text-base font-semibold text-moss-700">
          다 자랐어요. 그동안 고마웠어요.
        </p>
      )}
    </section>
  );
}
