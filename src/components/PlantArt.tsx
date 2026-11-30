import { cropGlyph, LINE } from "@/components/art";
import type { Character } from "@/lib/characters";
import type { Health, Stage } from "@/lib/growth";

/*
 * 같이 자라고 같이 시드는 친구.
 *
 * 몸이 곧 얼굴이다. 둥근 몸이 흙에 앉아 있고 머리에서 잎이 돋는다.
 * 줄기 끝에 얼굴을 얹었더니 비쩍 마르고 각져 보여서, 몸을 둥글게 다시 잡았다.
 *
 * 자랄수록 몸이 커지고 잎이 늘어난다.
 * 시들면 잎이 아래로 돌아가고 빛이 바래고 눈을 감는다.
 * 키는 줄지 않는다 — 진짜 식물도 시든다고 작아지지 않는다.
 */

const STAGE_ORDER: Stage[] = [
  "seed",
  "sprout",
  "seedling",
  "grown",
  "flower",
  "fruit",
  "harvest",
];

/** 단계마다 몸 크기와 잎 수 */
const BODY = [
  { r: 7.5, leaves: 0 }, // 씨앗
  { r: 10, leaves: 2 }, // 싹
  { r: 13, leaves: 2 }, // 어린 포기
  { r: 16, leaves: 4 }, // 자란 포기
  { r: 17, leaves: 4 }, // 꽃
  { r: 18, leaves: 4 }, // 열매
  { r: 18, leaves: 4 }, // 수확
];

/** 시들수록 마른 빛을 섞는다. 몸 색은 작물마다 다르므로 섞을 정도만 정한다. */
const DRY = "#c9ad6b";

const LOOK: Record<
  Health,
  { droop: number; dry: number; soil: string; fade: number }
> = {
  fresh: { droop: 0, dry: 0, soil: "#c3a176", fade: 1 },
  thirsty: { droop: 14, dry: 18, soil: "#c3a176", fade: 1 },
  wilting: { droop: 32, dry: 48, soil: "#cdb391", fade: 0.9 },
  parched: { droop: 52, dry: 72, soil: "#cdb391", fade: 0.78 },
};

/** 몸 색과 마른 빛을 섞는다 */
function dried(color: string, dry: number): string {
  if (dry === 0) return color;
  return `color-mix(in srgb, ${color} ${100 - dry}%, ${DRY} ${dry}%)`;
}

/** 둥근 잎 한 장. 각도를 주면 그만큼 돌아간다. */
function Leaf({
  x,
  y,
  angle,
  size,
  fill,
}: {
  x: number;
  y: number;
  angle: number;
  size: number;
  fill: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path
        d="M0 0 C-1.5 -7 -6 -12 -11 -13 C-12.5 -7.5 -8 -2.5 0 0 Z"
        fill={fill}
      />
      <path d="M0 0 C-3 -4 -6 -7 -9 -9" strokeWidth={1.1} opacity={0.5} />
    </g>
  );
}

function Face({
  cx,
  cy,
  r,
  health,
  eyes,
}: {
  cx: number;
  cy: number;
  r: number;
  health: Health;
  eyes: Character["eyes"];
}) {
  const gap = r * 0.42;
  const eyeR = r * 0.11;
  const closed = health === "parched" || health === "wilting";
  const mouthY = cy + r * 0.36;
  const w = r * 0.26;

  return (
    <g stroke="#5a5544" strokeWidth={r * 0.1} strokeLinecap="round" fill="none">
      {closed ? (
        <>
          <path d={`M${cx - gap - w} ${cy} q${w} ${w * 0.9} ${w * 2} 0`} />
          <path d={`M${cx + gap - w} ${cy} q${w} ${w * 0.9} ${w * 2} 0`} />
        </>
      ) : eyes === "curve" ? (
        <>
          <path d={`M${cx - gap - w} ${cy + w * 0.4} q${w} ${-w * 1.2} ${w * 2} 0`} />
          <path d={`M${cx + gap - w} ${cy + w * 0.4} q${w} ${-w * 1.2} ${w * 2} 0`} />
        </>
      ) : (
        <>
          <circle cx={cx - gap} cy={cy} r={eyes === "round" ? eyeR * 1.4 : eyeR} fill="#5a5544" stroke="none" />
          <circle cx={cx + gap} cy={cy} r={eyes === "round" ? eyeR * 1.4 : eyeR} fill="#5a5544" stroke="none" />
          {eyes === "round" && (
            <>
              <circle cx={cx - gap + eyeR * 0.5} cy={cy - eyeR * 0.5} r={eyeR * 0.45} fill="#fff" stroke="none" />
              <circle cx={cx + gap + eyeR * 0.5} cy={cy - eyeR * 0.5} r={eyeR * 0.45} fill="#fff" stroke="none" />
            </>
          )}
        </>
      )}

      {/* 입 */}
      {health === "fresh" ? (
        <path d={`M${cx - w} ${mouthY} q${w} ${w * 1.1} ${w * 2} 0`} />
      ) : health === "thirsty" ? (
        <path d={`M${cx - w * 0.8} ${mouthY} h${w * 1.6}`} />
      ) : (
        <path d={`M${cx - w * 0.8} ${mouthY + w * 0.3} q${w * 0.8} ${-w} ${w * 1.6} 0`} />
      )}

      {/* 볼 */}
      {health === "fresh" && (
        <>
          <circle cx={cx - gap * 1.9} cy={mouthY - w * 0.3} r={r * 0.1} fill="#e8a79a" stroke="none" opacity={0.75} />
          <circle cx={cx + gap * 1.9} cy={mouthY - w * 0.3} r={r * 0.1} fill="#e8a79a" stroke="none" opacity={0.75} />
        </>
      )}
    </g>
  );
}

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
  const bodyColor = dried(character.body, look.dry);
  // 잎은 몸보다 한 톤 짙다
  const leafColor = dried(
    `color-mix(in srgb, ${character.body} 82%, #4f7a3c 18%)`,
    look.dry,
  );

  const cx = 50;
  const groundY = 86;
  // 몸이 흙에 살짝 묻혀 앉는다
  const cy = groundY - body.r * 0.82;
  const lean = look.droop * 0.1;

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={`${cropName} 친구`}
      fill="none"
      stroke={LINE}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 흙 */}
      <path
        d={`M18 ${groundY}c0-5 14-8 32-8s32 3 32 8-14 7-32 7-32-2-32-7z`}
        fill={look.soil}
      />
      <path
        d={`M32 ${groundY + 1}h.01M50 ${groundY + 3}h.01M68 ${groundY + 1}h.01`}
        strokeWidth={2}
        stroke="#a6855c"
      />

      <g transform={`rotate(${lean} ${cx} ${groundY})`} opacity={look.fade}>
        {/* 잎 — 몸 위에서 좌우로 돋는다 */}
        {body.leaves >= 2 && (
          <>
            <Leaf
              x={cx - body.r * 0.3}
              y={cy - body.r * 0.75}
              angle={-18 + look.droop}
              size={body.r / 13}
              fill={leafColor}
            />
            <g transform={`translate(${cx * 2} 0) scale(-1 1)`}>
              <Leaf
                x={cx - body.r * 0.3}
                y={cy - body.r * 0.75}
                angle={-18 + look.droop}
                size={body.r / 13}
                fill={leafColor}
              />
            </g>
          </>
        )}
        {/* 몸 — 아래가 살짝 넓은 둥근 모양 */}
        <path
          d={`M${cx} ${cy - body.r}
              c${body.r * 0.95} 0 ${body.r * 1.12} ${body.r * 0.82} ${body.r * 1.12} ${body.r * 1.1}
              c0 ${body.r * 0.62} ${-body.r * 0.52} ${body.r * 0.98} ${-body.r * 1.12} ${body.r * 0.98}
              c${-body.r * 0.6} 0 ${-body.r * 1.12} ${-body.r * 0.36} ${-body.r * 1.12} ${-body.r * 0.98}
              c0 ${-body.r * 0.28} ${body.r * 0.17} ${-body.r * 1.1} ${body.r * 1.12} ${-body.r * 1.1}z`}
          fill={bodyColor}
        />

        {/* 씨앗일 때는 껍질 무늬 */}
        {level === 0 && (
          <path
            d={`M${cx - body.r * 0.5} ${cy + body.r * 0.1}q${body.r * 0.5} ${body.r * 0.3} ${body.r} 0`}
            opacity={0.35}
          />
        )}

        <Face cx={cx} cy={cy} r={body.r} health={health} eyes={character.eyes} />

        {/* 아래 잎은 몸 앞에 둔다. 뒤에 두면 몸에 가려 보이지 않는다 */}
        {body.leaves >= 4 && (
          <>
            <Leaf
              x={cx - body.r * 1.02}
              y={cy + body.r * 0.52}
              angle={74 + look.droop * 0.5}
              size={body.r / 19}
              fill={leafColor}
            />
            <g transform={`translate(${cx * 2} 0) scale(-1 1)`}>
              <Leaf
                x={cx - body.r * 1.02}
                y={cy + body.r * 0.52}
                angle={74 + look.droop * 0.5}
                size={body.r / 19}
                fill={leafColor}
              />
            </g>
          </>
        )}

        {/* 꽃 — 머리 옆에 */}
        {level >= 4 && (
          <g opacity={health === "parched" ? 0.5 : 1}>
            <g transform={`translate(${cx + body.r * 0.95} ${cy - body.r * 0.92}) scale(${body.r / 46})`}>
              <path
                d="M0 -9c3 0 5 2 5 5 3-2 7-1 8 2s-1 7-5 7c2 3 1 7-2 8s-6-1-6-5c0 4-3 6-6 5s-4-5-2-8c-4 0-6-4-5-7s5-4 8-2c0-3 2-5 5-5z"
                fill="#f6dd8c"
              />
              <circle cx={0} cy={2} r={3.4} fill="#e2a263" />
            </g>
          </g>
        )}

        {/* 열매 — 여기서만 작물마다 다르다 */}
        {level >= 5 && (
          <g opacity={health === "parched" ? 0.55 : 1}>
            <g transform={`translate(${cx - body.r * 2.35} ${cy - body.r * 0.75}) scale(${body.r / 40})`}>
              {cropGlyph(cropName)}
            </g>
          </g>
        )}

        {/* 다 자라고 싱싱할 때만 반짝인다 */}
        {level >= 6 && health === "fresh" && (
          <>
            <path d={`M${cx - body.r * 1.5} ${cy - body.r * 1.25}l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8z`} fill="#f3d57a" />
            <path d={`M${cx + body.r * 1.55} ${cy + body.r * 0.95}l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z`} fill="#f3d57a" />
          </>
        )}
      </g>

      {/* 목마를 때 떨어진 잎 */}
      {(health === "wilting" || health === "parched") && (
        <g transform={`translate(72 ${groundY - 1}) rotate(70) scale(0.5)`}>
          <path d="M0 0 C-1.5 -7 -6 -12 -11 -13 C-12.5 -7.5 -8 -2.5 0 0 Z" fill="#b9a05e" />
        </g>
      )}
    </svg>
  );
}
