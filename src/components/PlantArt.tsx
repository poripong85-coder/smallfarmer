import { cropGlyph } from "@/components/art";
import type { Character } from "@/lib/characters";
import type { Health, Stage } from "@/lib/growth";

/*
 * 같이 자라고 같이 시드는 친구.
 *
 * 색칠한 동그라미는 종이 같아서 천으로 다시 지었다.
 * 몸은 오려 붙인 펠트고, 둘레에 홈질이 돌고, 깅엄 짜임이 비친다.
 * 눈은 꿰어 달린 단추, 입은 박음질이다.
 *
 * 자랄수록 몸이 커지고 잎이 늘어난다.
 * 시들면 물 빠진 천처럼 색이 마르고 실땀이 느슨해지고,
 * 끝내 실 한 올이 풀려 늘어진다. 키는 줄지 않는다 —
 * 진짜 식물도 시든다고 작아지지 않는다.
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

/** 시들수록 물 빠진 빛을 섞는다. 몸 색은 작물마다 다르니 섞을 정도만 정한다. */
const DRY = "#c9ad6b";
/** 실 색 */
const THREAD = "#fdf7ea";
/** 바느질 자리의 그늘 */
const SEAM = "#7a6a45";

const LOOK: Record<
  Health,
  {
    droop: number;
    dry: number;
    fade: number;
    /** 실땀 사이가 벌어지는 정도 — 시들면 실이 느슨해진다 */
    slack: number;
  }
> = {
  fresh: { droop: 0, dry: 0, fade: 1, slack: 1 },
  thirsty: { droop: 14, dry: 18, fade: 1, slack: 1.35 },
  wilting: { droop: 32, dry: 48, fade: 0.92, slack: 1.9 },
  parched: { droop: 52, dry: 72, fade: 0.82, slack: 2.6 },
};

/** 몸 색과 마른 빛을 섞는다 */
function dried(color: string, dry: number): string {
  if (dry === 0) return color;
  return `color-mix(in srgb, ${color} ${100 - dry}%, ${DRY} ${dry}%)`;
}

/**
 * 타원 안에 실을 깐다.
 *
 * 패턴이나 clipPath 를 쓰면 id 가 필요하고, 한 화면에 친구가 여럿 서면
 * 같은 id 가 겹쳐 서로의 무늬를 가져다 쓴다. 그래서 좌표로 직접 짰다.
 * 타원 식으로 각 줄의 길이를 구하니 천 밖으로 삐져나오지 않는다.
 */
function weave(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  gap: number,
): { warp: string; weft: string } {
  const warp: string[] = []; // 가로실
  const weft: string[] = []; // 세로실
  const f = (n: number) => n.toFixed(1);

  for (let y = cy - ry + gap * 0.6; y < cy + ry; y += gap) {
    const t = (y - cy) / ry;
    const half = rx * Math.sqrt(Math.max(0, 1 - t * t));
    if (half > 0.8) warp.push(`M${f(cx - half)} ${f(y)}h${f(half * 2)}`);
  }
  for (let x = cx - rx + gap * 0.6; x < cx + rx; x += gap) {
    const t = (x - cx) / rx;
    const half = ry * Math.sqrt(Math.max(0, 1 - t * t));
    if (half > 0.8) weft.push(`M${f(x)} ${f(cy - half)}v${f(half * 2)}`);
  }
  return { warp: warp.join(" "), weft: weft.join(" ") };
}

/** 오려 붙인 펠트 잎 한 장. 가장자리를 실로 둘렀다. */
function Leaf({
  x,
  y,
  angle,
  size,
  fill,
  edge,
  slack,
}: {
  x: number;
  y: number;
  angle: number;
  size: number;
  fill: string;
  edge: string;
  slack: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path
        d="M0 0C-1.5 -7 -6 -12 -11 -13 -12.5 -7.5 -8 -2.5 0 0Z"
        fill={fill}
        stroke={edge}
        strokeWidth={1}
      />
      {/* 둘레를 둘러 뜬 홈질 */}
      <path
        d="M-1.4 -1.6C-2.6 -6.6 -6.2 -10.6 -10.2 -11.6"
        fill="none"
        stroke={THREAD}
        strokeWidth={0.9}
        strokeDasharray={`1.5 ${(1.5 * slack).toFixed(1)}`}
        opacity={0.85}
      />
      {/* 잎맥도 한 땀 */}
      <path
        d="M-1 -0.6C-3 -4 -6 -7 -9 -8.8"
        fill="none"
        stroke={edge}
        strokeWidth={0.8}
        strokeDasharray={`1.3 ${(1.3 * slack).toFixed(1)}`}
        opacity={0.6}
      />
    </g>
  );
}

/** 꿰어 달린 눈, 박음질한 입 */
function Face({
  cx,
  cy,
  r,
  health,
  eyes,
  slack,
}: {
  cx: number;
  cy: number;
  r: number;
  health: Health;
  eyes: Character["eyes"];
  slack: number;
}) {
  const gap = r * 0.42;
  const eyeR = r * 0.13;
  const closed = health === "parched" || health === "wilting";
  const mouthY = cy + r * 0.36;
  const w = r * 0.26;
  const sw = Math.max(0.7, r * 0.075);
  const dash = (len: number) => `${len.toFixed(1)} ${(len * slack).toFixed(1)}`;

  /** 단추 하나 — 펠트 원판에 실구멍 두 개, 그 위로 꿰맨 실 */
  const button = (bx: number) => (
    <g>
      <circle cx={bx} cy={cy} r={eyeR} fill="#4a4336" stroke="none" />
      <circle
        cx={bx - eyeR * 0.36}
        cy={cy - eyeR * 0.12}
        r={eyeR * 0.17}
        fill={THREAD}
        stroke="none"
        opacity={0.9}
      />
      <circle
        cx={bx + eyeR * 0.36}
        cy={cy - eyeR * 0.12}
        r={eyeR * 0.17}
        fill={THREAD}
        stroke="none"
        opacity={0.9}
      />
      <path
        d={`M${bx - eyeR * 0.36} ${cy - eyeR * 0.12}h${eyeR * 0.72}`}
        stroke={THREAD}
        strokeWidth={sw * 0.5}
        opacity={0.8}
      />
      {/* 빛 한 점 */}
      <circle
        cx={bx - eyeR * 0.3}
        cy={cy - eyeR * 0.45}
        r={eyeR * 0.22}
        fill="#fff"
        stroke="none"
        opacity={0.75}
      />
    </g>
  );

  return (
    <g stroke={SEAM} strokeWidth={sw} strokeLinecap="round" fill="none">
      {closed ? (
        // 감은 눈 — 실 두 땀
        <>
          <path
            d={`M${cx - gap - w} ${cy} q${w} ${w * 0.9} ${w * 2} 0`}
            strokeDasharray={dash(w * 0.5)}
          />
          <path
            d={`M${cx + gap - w} ${cy} q${w} ${w * 0.9} ${w * 2} 0`}
            strokeDasharray={dash(w * 0.5)}
          />
        </>
      ) : eyes === "curve" ? (
        <>
          <path
            d={`M${cx - gap - w} ${cy + w * 0.4} q${w} ${-w * 1.2} ${w * 2} 0`}
            strokeDasharray={dash(w * 0.55)}
          />
          <path
            d={`M${cx + gap - w} ${cy + w * 0.4} q${w} ${-w * 1.2} ${w * 2} 0`}
            strokeDasharray={dash(w * 0.55)}
          />
        </>
      ) : eyes === "round" ? (
        <>
          {button(cx - gap)}
          {button(cx + gap)}
        </>
      ) : (
        // 프렌치 노트 — 실을 감아 만든 작은 매듭
        <>
          <circle
            cx={cx - gap}
            cy={cy}
            r={eyeR * 0.72}
            fill="#4a4336"
            stroke="none"
          />
          <circle
            cx={cx + gap}
            cy={cy}
            r={eyeR * 0.72}
            fill="#4a4336"
            stroke="none"
          />
          <path
            d={`M${cx - gap - eyeR * 0.5} ${cy + eyeR * 0.3}q${eyeR * 0.5} ${-eyeR} ${eyeR} ${-eyeR * 0.2}`}
            stroke={THREAD}
            strokeWidth={sw * 0.45}
            opacity={0.7}
          />
          <path
            d={`M${cx + gap - eyeR * 0.5} ${cy + eyeR * 0.3}q${eyeR * 0.5} ${-eyeR} ${eyeR} ${-eyeR * 0.2}`}
            stroke={THREAD}
            strokeWidth={sw * 0.45}
            opacity={0.7}
          />
        </>
      )}

      {/* 입 — 박음질 */}
      {health === "fresh" ? (
        <path
          d={`M${cx - w} ${mouthY} q${w} ${w * 1.1} ${w * 2} 0`}
          strokeDasharray={dash(w * 0.45)}
        />
      ) : health === "thirsty" ? (
        <path
          d={`M${cx - w * 0.8} ${mouthY} h${w * 1.6}`}
          strokeDasharray={dash(w * 0.4)}
        />
      ) : (
        <path
          d={`M${cx - w * 0.8} ${mouthY + w * 0.3} q${w * 0.8} ${-w} ${w * 1.6} 0`}
          strokeDasharray={dash(w * 0.4)}
        />
      )}

      {/* 볼 — 덧대 붙인 천 조각 */}
      {health === "fresh" && (
        <>
          <circle
            cx={cx - gap * 1.9}
            cy={mouthY - w * 0.3}
            r={r * 0.12}
            fill="#e8a79a"
            stroke="none"
            opacity={0.7}
          />
          <circle
            cx={cx + gap * 1.9}
            cy={mouthY - w * 0.3}
            r={r * 0.12}
            fill="#e8a79a"
            stroke="none"
            opacity={0.7}
          />
          <circle
            cx={cx - gap * 1.9}
            cy={mouthY - w * 0.3}
            r={r * 0.12}
            stroke={THREAD}
            strokeWidth={sw * 0.4}
            strokeDasharray={dash(r * 0.07)}
            opacity={0.7}
          />
          <circle
            cx={cx + gap * 1.9}
            cy={mouthY - w * 0.3}
            r={r * 0.12}
            stroke={THREAD}
            strokeWidth={sw * 0.4}
            strokeDasharray={dash(r * 0.07)}
            opacity={0.7}
          />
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
  // 오린 자리 — 천 색에 바느질 그늘을 섞는다
  const edge = dried(
    `color-mix(in srgb, ${character.body} 68%, ${SEAM} 32%)`,
    look.dry,
  );
  const leafEdge = dried(
    `color-mix(in srgb, ${character.body} 55%, ${SEAM} 45%)`,
    look.dry,
  );

  // 체크실도 몸과 같이 물이 빠진다
  const checkColor = dried(character.check, look.dry);

  const cx = 50;
  const groundY = 86;
  // 몸이 흙에 살짝 묻혀 앉는다
  const cy = groundY - body.r * 0.82;
  const lean = look.droop * 0.1;
  const sw = Math.max(0.7, body.r * 0.075);

  // 몸의 둘레. 아래가 살짝 넓은 둥근 모양.
  const bodyD = `M${cx} ${cy - body.r}
      c${body.r * 0.95} 0 ${body.r * 1.12} ${body.r * 0.82} ${body.r * 1.12} ${body.r * 1.1}
      c0 ${body.r * 0.62} ${-body.r * 0.52} ${body.r * 0.98} ${-body.r * 1.12} ${body.r * 0.98}
      c${-body.r * 0.6} 0 ${-body.r * 1.12} ${-body.r * 0.36} ${-body.r * 1.12} ${-body.r * 0.98}
      c0 ${-body.r * 0.28} ${body.r * 0.17} ${-body.r * 1.1} ${body.r * 1.12} ${-body.r * 1.1}z`;

  // 깅엄 — 넓은 실띠를 가로세로로 깔면 겹치는 칸이 짙어져 체크가 된다
  const check = weave(
    cx,
    cy + body.r * 0.05,
    body.r * 1.04,
    body.r * 0.98,
    Math.max(3.2, body.r * 0.36),
  );
  // 천의 결 — 가는 실
  const grain = weave(
    cx,
    cy + body.r * 0.05,
    body.r * 1.0,
    body.r * 0.94,
    Math.max(1.6, body.r * 0.15),
  );
  // 흙자루 — 올이 굵은 삼베. 씨앗 옆에서 너무 넓지 않게 포기만큼만 돋운다.
  const hw = 18 + body.r * 0.8;
  const soilD =
    `M${(50 - hw).toFixed(1)} ${groundY}` +
    `c0-5 ${(hw * 0.44).toFixed(1)} -8 ${hw.toFixed(1)} -8` +
    `s${hw.toFixed(1)} 3 ${hw.toFixed(1)} 8` +
    ` ${(-hw * 0.44).toFixed(1)} 7 ${(-hw).toFixed(1)} 7` +
    ` ${(-hw).toFixed(1)} -2 ${(-hw).toFixed(1)} -7z`;
  const burlap = weave(50, groundY + 1, hw - 2, 6.4, 2.6);

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label={`${cropName} 친구`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* 흙 — 삼베처럼 올이 보인다 */}
      <g>
        <path
          d={soilD}
          fill={
            health === "fresh" || health === "thirsty" ? "#c3a176" : "#cdb391"
          }
        />
        <path d={burlap.warp} stroke="#a6855c" strokeWidth={0.7} opacity={0.5} />
        <path d={burlap.weft} stroke="#8e6f49" strokeWidth={0.6} opacity={0.35} />
        {/* 터진 올 몇 가닥 */}
        <path
          d={`M${(52 - hw).toFixed(1)} ${groundY + 4}q2 1.6 4.4 1.2M${(44 + hw).toFixed(1)} ${groundY + 4.4}q2.4 1.4 4.6 0.6`}
          stroke="#a6855c"
          strokeWidth={0.7}
          opacity={0.6}
        />
      </g>

      <g transform={`rotate(${lean} ${cx} ${groundY})`} opacity={look.fade}>
        {/* 잎 — 몸 위에서 좌우로 돋는다 */}
        {body.leaves >= 2 && (
          <>
            <Leaf
              x={cx - body.r * 0.52}
              y={cy - body.r * 0.62}
              angle={-5 - look.droop}
              size={body.r / 11}
              fill={leafColor}
              edge={leafEdge}
              slack={look.slack}
            />
            <g transform={`translate(${cx * 2} 0) scale(-1 1)`}>
              <Leaf
                x={cx - body.r * 0.46}
                y={cy - body.r * 0.52}
                angle={-24 - look.droop}
                size={body.r / 12.5}
                fill={leafColor}
                edge={leafEdge}
                slack={look.slack}
              />
            </g>
          </>
        )}

        {/* 몸 — 오려 붙인 천 */}
        <path d={bodyD} fill={bodyColor} stroke={edge} strokeWidth={sw * 0.95} />

        {/* 짜임: 가는 결 위에 깅엄 체크 */}
        <g strokeLinecap="butt">
          <path
            d={grain.warp}
            stroke="#ffffff"
            strokeWidth={0.5}
            opacity={0.16}
          />
          <path d={grain.weft} stroke={SEAM} strokeWidth={0.45} opacity={0.1} />
          {/* 체크 — 가로실과 세로실이 겹치는 칸이 짙어진다 */}
          <path
            d={check.warp}
            stroke={checkColor}
            strokeWidth={Math.max(1.8, body.r * 0.2)}
            opacity={0.3}
          />
          <path
            d={check.weft}
            stroke={checkColor}
            strokeWidth={Math.max(1.8, body.r * 0.2)}
            opacity={0.3}
          />
        </g>

        {/* 둘레를 돌아가는 홈질 */}
        <g
          transform={`translate(${cx} ${cy}) scale(0.87) translate(${-cx} ${-cy})`}
        >
          <path
            d={bodyD}
            stroke={THREAD}
            strokeWidth={sw * 0.8}
            strokeDasharray={`${(body.r * 0.16).toFixed(1)} ${(body.r * 0.16 * look.slack).toFixed(1)}`}
            opacity={0.8}
          />
        </g>

        {/* 머리에 잎을 꿰어 붙인 자리 */}
        {body.leaves >= 2 && (
          <path
            d={`M${cx - body.r * 0.34} ${cy - body.r * 0.9}h${body.r * 0.68}`}
            stroke={THREAD}
            strokeWidth={sw * 0.6}
            strokeDasharray={`${(body.r * 0.1).toFixed(1)} ${(body.r * 0.12 * look.slack).toFixed(1)}`}
            opacity={0.7}
          />
        )}

        {/* 씨앗일 때는 껍질을 꿴 솔기 */}
        {level === 0 && (
          <path
            d={`M${cx - body.r * 0.5} ${cy + body.r * 0.1}q${body.r * 0.5} ${body.r * 0.3} ${body.r} 0`}
            stroke={SEAM}
            strokeWidth={sw * 0.7}
            strokeDasharray="1.2 1.2"
            opacity={0.45}
          />
        )}

        <Face
          cx={cx}
          cy={cy}
          r={body.r}
          health={health}
          eyes={character.eyes}
          slack={look.slack}
        />

        {/* 아래 잎은 몸 앞에 둔다. 뒤에 두면 몸에 가려 보이지 않는다 */}
        {body.leaves >= 4 && (
          <>
            <Leaf
              x={cx - body.r * 0.66}
              y={cy + body.r * 0.8}
              angle={-124 - look.droop * 0.4}
              size={body.r / 19}
              fill={leafColor}
              edge={leafEdge}
              slack={look.slack}
            />
            <g transform={`translate(${cx * 2} 0) scale(-1 1)`}>
              <Leaf
                x={cx - body.r * 0.66}
                y={cy + body.r * 0.8}
                angle={-124 - look.droop * 0.4}
                size={body.r / 19}
                fill={leafColor}
                edge={leafEdge}
                slack={look.slack}
              />
            </g>
          </>
        )}

        {/* 꽃 — 머리 옆에 꿰어 달았다 */}
        {level >= 4 && (
          <g opacity={health === "parched" ? 0.5 : 1}>
            <g
              transform={`translate(${cx + body.r * 0.74} ${cy - body.r * 0.78}) scale(${body.r / 38})`}
            >
              <path
                d="M0 -9c3 0 5 2 5 5 3-2 7-1 8 2s-1 7-5 7c2 3 1 7-2 8s-6-1-6-5c0 4-3 6-6 5s-4-5-2-8c-4 0-6-4-5-7s5-4 8-2c0-3 2-5 5-5z"
                fill="#f6dd8c"
                stroke="#cfa860"
                strokeWidth={1}
              />
              <circle cx={0} cy={2} r={3.4} fill="#e2a263" />
              {/* 꽃 가운데를 감은 매듭 */}
              <path
                d="M-2 1.4q2 -1.8 4 0M-1.6 3.2q1.6 1.4 3.2 0"
                stroke={THREAD}
                strokeWidth={0.9}
                opacity={0.75}
              />
            </g>
          </g>
        )}

        {/* 열매 — 여기서만 작물마다 다르다 */}
        {level >= 5 && (
          <g opacity={health === "parched" ? 0.55 : 1}>
            <g
              transform={`translate(${cx - body.r * 1.46} ${cy + body.r * 0.3}) scale(${body.r / 34})`}
              stroke={SEAM}
              strokeWidth={1.6}
            >
              {cropGlyph(cropName)}
            </g>
          </g>
        )}

        {/* 다 자라고 싱싱할 때만 반짝인다 */}
        {level >= 6 && health === "fresh" && (
          <>
            <path
              d={`M${cx - body.r * 1.5} ${cy - body.r * 1.25}l1.8 4.4 4.4 1.8-4.4 1.8-1.8 4.4-1.8-4.4-4.4-1.8 4.4-1.8z`}
              fill="#f3d57a"
            />
            <path
              d={`M${cx + body.r * 1.55} ${cy + body.r * 0.95}l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z`}
              fill="#f3d57a"
            />
          </>
        )}
      </g>

      {/* 시들면 잎 한 장이 떨어지고, 더 시들면 실 한 올이 풀려 늘어진다 */}
      {(health === "wilting" || health === "parched") && (
        <g transform={`translate(72 ${groundY - 1}) rotate(70) scale(0.5)`}>
          <path
            d="M0 0C-1.5 -7 -6 -12 -11 -13 -12.5 -7.5 -8 -2.5 0 0Z"
            fill="#b9a05e"
            stroke="#9c8349"
            strokeWidth={1}
          />
        </g>
      )}
      {health === "parched" && (
        <path
          d={`M${cx + body.r * 1.05} ${cy + body.r * 0.5}q3 2.6 1.4 5.4 -1.6 2.8 1.2 4.6`}
          stroke={THREAD}
          strokeWidth={0.8}
          opacity={0.85}
        />
      )}
    </svg>
  );
}
