import { cropGlyph, LINE } from "@/components/art";
import type { Character } from "@/lib/characters";
import type { Health, Stage } from "@/lib/growth";

/*
 * 같이 자라고 같이 시드는 식물.
 *
 * 줄기와 잎은 모든 작물이 함께 쓰고, 열매만 그 작물의 것을 얹는다.
 * 작물마다 단계를 다 그리면 아흔 장이 되는데 그렇게까지 할 일은 아니다.
 *
 * 자람은 기록이 정하고, 시듦은 물 준 지 며칠 됐는지가 정한다.
 * 시들면 잎이 처지고 빛이 바랜다. 줄기도 조금 휜다.
 * 키는 줄지 않는다 — 진짜 식물도 시든다고 작아지지는 않는다.
 */

const SOIL = "#c3a176";
const SOIL_DRY = "#cdb391";

/** 시들수록 잎이 처지고 누레진다 */
const LOOK: Record<
  Health,
  { droop: number; leaf: string; leafDark: string; stem: string; soil: string }
> = {
  fresh: { droop: 0, leaf: "#9dc07a", leafDark: "#7faa5b", stem: "#6f9a52", soil: SOIL },
  thirsty: { droop: 10, leaf: "#aec083", leafDark: "#8fa567", stem: "#79955a", soil: SOIL },
  wilting: { droop: 24, leaf: "#c2bd77", leafDark: "#a89f5f", stem: "#8d8f52", soil: SOIL_DRY },
  parched: { droop: 38, leaf: "#c7ab68", leafDark: "#ab8f55", stem: "#917f4c", soil: SOIL_DRY },
};

/*
 * 얼굴.
 * 싱싱하면 눈이 또렷하고 웃는다. 목마르면 눈이 처지고 입이 굳는다.
 * 많이 시들면 눈을 감는다 — 아픈 것이지 죽은 것은 아니다.
 */
function Face({
  cx,
  cy,
  scale,
  health,
  eyes,
}: {
  cx: number;
  cy: number;
  scale: number;
  health: Health;
  eyes: Character["eyes"];
}) {
  const s = scale;
  const gap = 4.4 * s;
  const closed = health === "parched";
  const sleepy = health === "wilting";

  return (
    <g stroke="#5d5847" strokeWidth={1.5 * s} strokeLinecap="round" fill="none">
      {closed || sleepy ? (
        // 감은 눈 / 반쯤 감은 눈
        <>
          <path d={`M${cx - gap - 1.6 * s} ${cy} q${1.6 * s} ${1.6 * s} ${3.2 * s} 0`} />
          <path d={`M${cx + gap - 1.6 * s} ${cy} q${1.6 * s} ${1.6 * s} ${3.2 * s} 0`} />
        </>
      ) : eyes === "curve" ? (
        <>
          <path d={`M${cx - gap - 1.6 * s} ${cy + 0.8 * s} q${1.6 * s} ${-2 * s} ${3.2 * s} 0`} />
          <path d={`M${cx + gap - 1.6 * s} ${cy + 0.8 * s} q${1.6 * s} ${-2 * s} ${3.2 * s} 0`} />
        </>
      ) : (
        <>
          <circle cx={cx - gap} cy={cy} r={eyes === "round" ? 1.5 * s : 1 * s} fill="#5d5847" stroke="none" />
          <circle cx={cx + gap} cy={cy} r={eyes === "round" ? 1.5 * s : 1 * s} fill="#5d5847" stroke="none" />
        </>
      )}

      {/* 입 */}
      {health === "fresh" ? (
        <path d={`M${cx - 2.4 * s} ${cy + 4 * s} q${2.4 * s} ${2.4 * s} ${4.8 * s} 0`} />
      ) : health === "thirsty" ? (
        <path d={`M${cx - 2 * s} ${cy + 4.4 * s} h${4 * s}`} />
      ) : (
        <path d={`M${cx - 2.2 * s} ${cy + 5 * s} q${2.2 * s} ${-2 * s} ${4.4 * s} 0`} />
      )}

      {/* 많이 시들면 볼에 마른 기색 */}
      {closed && (
        <>
          <path d={`M${cx - gap - 3 * s} ${cy + 3 * s} l${1.4 * s} ${1.4 * s}`} opacity={0.5} />
          <path d={`M${cx + gap + 1.6 * s} ${cy + 3 * s} l${1.4 * s} ${1.4 * s}`} opacity={0.5} />
        </>
      )}
    </g>
  );
}

const STAGE_ORDER: Stage[] = [
  "seed",
  "sprout",
  "seedling",
  "grown",
  "flower",
  "fruit",
  "harvest",
];

function Leaf({
  y,
  side,
  size = 1,
  droop,
  fill,
}: {
  y: number;
  side: -1 | 1;
  size?: number;
  droop: number;
  fill: string;
}) {
  // 처질수록 잎끝이 아래로 내려간다
  const tipDrop = droop * 0.55 * size;
  return (
    <path
      d={`M40 ${y} c${side * 13 * size} ${-5 * size + tipDrop} ${side * 19 * size} ${-14 * size + tipDrop} ${side * 17 * size} ${-19 * size + tipDrop} c${-7 * size} ${-1 * size} ${-15 * size} ${6 * size} ${-17 * size} ${19 * size}z`}
      fill={fill}
    />
  );
}

/** 단계마다 머리 크기와 잎이 달린 높이 */
const BODY = [
  { stemTop: 92, head: 0, leaves: [] as number[] },          // 씨앗
  { stemTop: 76, head: 7.5, leaves: [87] },                   // 싹
  { stemTop: 60, head: 9, leaves: [74, 85] },                 // 어린 포기
  { stemTop: 44, head: 10.5, leaves: [60, 72, 84] },          // 자란 포기
  { stemTop: 40, head: 11, leaves: [58, 70, 83] },            // 꽃
  { stemTop: 38, head: 11.5, leaves: [57, 69, 82] },          // 열매
  { stemTop: 38, head: 11.5, leaves: [57, 69, 82] },          // 수확
];

export default function PlantArt({
  stage,
  health = "fresh",
  cropName,
  character,
  className = "h-40 w-40",
}: {
  stage: Stage;
  health?: Health;
  cropName: string;
  character: Character;
  className?: string;
}) {
  const level = Math.max(0, STAGE_ORDER.indexOf(stage));
  const look = LOOK[health];
  const body = BODY[level];

  // 많이 시들면 줄기가 한쪽으로 휜다
  const bend = look.droop * 0.22;
  const headX = 40 + bend * 1.6;
  const headY = body.stemTop;

  return (
    <svg
      viewBox="0 0 80 110"
      className={className}
      role="img"
      aria-label={`${cropName} 친구`}
      fill="none"
      stroke={LINE}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M14 96c0-5 9-8 26-8s26 3 26 8-9 7-26 7-26-2-26-7z"
        fill={look.soil}
      />
      <path d="M26 95h.01M40 97h.01M54 95h.01" strokeWidth={2.2} stroke="#a6855c" />

      {level === 0 ? (
        // 흙에 묻힌 씨앗. 얼굴은 씨앗에 붙는다.
        <>
          <path d="M40 88c4 0 7 3 7 6s-3 6-7 6-7-3-7-6 3-6 7-6z" fill="#d8b47c" />
          <Face cx={40} cy={93} scale={0.72} health={health} eyes={character.eyes} />
        </>
      ) : (
        <>
          {/* 줄기 */}
          <path
            d={`M40 92 Q${40 + bend} ${(92 + headY) / 2} ${headX} ${headY + body.head * 0.6}`}
            stroke={look.stem}
            strokeWidth={2.4}
          />

          {/* 잎은 머리 아래에만 단다. 얼굴을 가리지 않게. */}
          {body.leaves.map((y, i) => (
            <Leaf
              key={y}
              y={y}
              side={i % 2 === 0 ? -1 : 1}
              size={0.72 + i * 0.1}
              droop={look.droop}
              fill={i % 2 === 0 ? look.leafDark : look.leaf}
            />
          ))}

          {/* 머리 — 잎이 둥글게 모인 자리 */}
          <path
            d={`M${headX} ${headY - body.head}
                c${body.head * 1.15} 0 ${body.head * 1.3} ${body.head * 0.9} ${body.head * 1.05} ${body.head * 1.45}
                c${-body.head * 0.35} ${body.head * 0.6} ${-body.head * 1.75} ${body.head * 0.6} ${-body.head * 2.1} 0
                c${-body.head * 0.25} ${-body.head * 0.55} ${-body.head * 0.1} ${-body.head * 1.45} ${body.head * 1.05} ${-body.head * 1.45}z`}
            fill={look.leaf}
          />

          <Face
            cx={headX}
            cy={headY + body.head * 0.1}
            scale={body.head / 10}
            health={health}
            eyes={character.eyes}
          />

          {/* 꽃 — 머리 옆에 핀다 */}
          {level >= 4 && (
            <g opacity={health === "parched" ? 0.45 : health === "wilting" ? 0.7 : 1}>
              <path
                d={`M${headX + body.head + 6} ${headY - 4}
                    c2 0 4 2 4 4 2-1 5 0 5 2s-2 4-4 4c1 2 0 4-2 4s-3-1-3-3c0 2-2 3-4 3s-3-2-2-4c-2 0-4-2-4-4s3-3 5-2c0-2 2-4 5-4z`}
                fill="#f3dc8a"
                transform={`translate(-7 0)`}
              />
            </g>
          )}

          {/* 열매 — 여기서만 작물마다 달라진다 */}
          {level >= 5 && (
            <g opacity={health === "parched" ? 0.55 : 1}>
              <g transform={`translate(${headX - body.head - 20} ${headY + 4}) scale(0.4)`}>
                {cropGlyph(cropName)}
              </g>
              <g transform={`translate(${headX + body.head - 4} ${headY + 12}) scale(0.34)`}>
                {cropGlyph(cropName)}
              </g>
            </g>
          )}

          {/* 다 자라고 싱싱할 때만 반짝인다 */}
          {level >= 6 && health === "fresh" && (
            <>
              <path d={`M${headX - body.head - 8} ${headY - 10}l2 5 5 2-5 2-2 5-2-5-5-2 5-2z`} fill="#f0cf72" />
              <path d={`M${headX + body.head + 6} ${headY + 18}l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z`} fill="#f0cf72" />
            </>
          )}
        </>
      )}

      {/* 목마를 때 떨어진 잎 */}
      {(health === "wilting" || health === "parched") && (
        <path d="M52 90c3-2 7-1 8 1-2 2-6 2-8-1z" fill="#b9a05e" opacity={0.85} />
      )}
    </svg>
  );
}
