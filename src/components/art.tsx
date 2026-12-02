/*
 * 손그림.
 *
 * 이모지를 쓰지 않고 직접 그린다. 선은 한 번에 그은 것처럼 끝을 둥글게 두고,
 * 좌우를 일부러 조금 어긋나게 잡아 자로 잰 느낌을 없앴다.
 * 색은 조각 색과 같은 결의 흐린 색을 쓴다.
 */

export const LINE = "#7a715d";

interface ArtProps {
  className?: string;
  style?: React.CSSProperties;
}

function Paper({
  children,
  label,
  className = "h-9 w-9",
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
      stroke={LINE}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ 작물 */

const CROP_ART: Record<string, React.ReactNode> = {
  고추: (
    <>
      <path d="M29 15c4 3 4 10 1 16-3 7-9 11-13 10-3-1-4-5-2-10 2-6 6-12 10-15 2-1 3-2 4-1z" fill="#dd6f61" />
      <path d="M28 15c0-3 0-5 2-6" />
      <path d="M24 15c3-2 7-2 9 0-2 2-6 2-9 0z" fill="#8fb36e" />
      <path d="M24 22c-2 5-4 10-4 14" stroke="#f3cdc6" />
    </>
  ),
  토마토: (
    <>
      <path d="M24 16c7 0 12 5 12 11s-5 10-12 10-12-4-12-10 5-11 12-11z" fill="#e0796a" />
      <path d="M19 15c2 2 3 3 5 3s3-1 5-3" fill="#8fb36e" />
      <path d="M24 13v3" />
      <path d="M18 24c0 4 1 6 3 8" stroke="#f6ddd6" />
    </>
  ),
  상추: (
    <>
      <path d="M24 36c-8 0-13-5-13-11 0-5 4-8 7-7 1-4 4-6 6-6s5 2 6 6c3-1 7 2 7 7 0 6-5 11-13 11z" fill="#9dc07a" />
      <path d="M24 18v18M17 23c2 4 4 7 7 9M31 23c-2 4-4 7-7 9" stroke="#6f9a52" />
    </>
  ),
  배추: (
    <>
      <path d="M17 20c0-6 3-10 7-10s7 4 7 10v10c0 5-3 8-7 8s-7-3-7-8z" fill="#f1f3dc" />
      <path d="M17 21c-3-4-3-9-1-11 3 0 5 3 6 7M31 21c3-4 3-9 1-11-3 0-5 3-6 7" fill="#9dc07a" />
      <path d="M24 12c2 3 3 7 3 11M24 12c-2 3-3 7-3 11" stroke="#8fb36e" />
      <path d="M21 26v9M27 26v9" stroke="#cfd9b0" />
    </>
  ),
  감자: (
    <>
      <path d="M17 15c7-3 16 0 18 8s-5 14-12 13-12-7-10-14c1-3 2-5 4-7z" fill="#d9b584" />
      <path d="M21 22h.01M27 26h.01M23 31h.01M30 20h.01" strokeWidth={2.4} />
    </>
  ),
  고구마: (
    <>
      <path d="M13 29c-2-7 4-14 12-15 8-1 12 4 10 9-2 6-9 6-13 9-3 2-8 2-9-3z" fill="#c38fa5" />
      <path d="M20 20c3 2 6 3 9 3" stroke="#e8cdd7" />
      <path d="M34 22c2-1 3-2 3-4" />
    </>
  ),
  오이: (
    <>
      <path d="M32 13c4 4 2 14-5 20s-15 6-17 1c-2-5 4-12 10-17 5-4 9-6 12-4z" fill="#7faa5b" />
      <path d="M26 18h.01M21 23h.01M16 28h.01M28 24h.01M19 31h.01" strokeWidth={2.2} stroke="#dcecc6" />
    </>
  ),
  가지: (
    <>
      <path d="M30 17c5 5 4 14-3 18s-15 1-16-5c-1-7 6-12 12-14 3-1 5-1 7 1z" fill="#9b85b8" />
      <path d="M27 16c0-3 1-5 3-6" />
      <path d="M23 16c3-2 7-2 9 0-2 2-6 2-9 0z" fill="#8fb36e" />
      <path d="M18 24c0 4 1 6 3 8" stroke="#ddd3ea" />
    </>
  ),
  깻잎: (
    <>
      <path d="M24 11c9 3 13 11 11 18-2 6-9 9-15 6-7-3-9-12-5-19 2-3 5-5 9-5z" fill="#95bb72" />
      <path d="M24 12c-1 8 0 16 2 23" stroke="#5c8244" />
      <path d="M22 19l-6-2M25 25l6-3M23 31l-6-2" stroke="#5c8244" />
    </>
  ),
  파: (
    <>
      <path d="M20 36c-3 0-5-2-5-5 0-4 2-16 3-20M24 36c-2 0-3-2-3-5 0-5 1-17 2-21M28 36c3 0 5-2 5-5 0-4-2-15-3-19" stroke="#6f9a52" />
      <path d="M15 31c3-2 15-2 18 0 0 3-2 5-5 5h-8c-3 0-5-2-5-5z" fill="#f2f0e2" />
    </>
  ),
  마늘: (
    <>
      <path d="M24 13c7 2 11 8 10 14-1 6-6 9-10 9s-9-3-10-9c-1-6 3-12 10-14z" fill="#f1ece0" />
      <path d="M24 14v22M18 18c-1 6-1 12 1 16M30 18c1 6 1 12-1 16" />
      <path d="M24 13c0-2 1-4 2-5" />
    </>
  ),
  양파: (
    <>
      <path d="M24 16c8 0 12 6 12 11s-5 10-12 10-12-3-12-10 4-11 12-11z" fill="#e8d2b8" />
      <path d="M24 16v21M17 21c-2 5-2 10 0 14M31 21c2 5 2 10 0 14" stroke="#c3a383" />
      <path d="M24 16c-1-3 0-5 2-6M24 16c-2-2-4-3-6-3" stroke="#8fb36e" />
    </>
  ),
  호박: (
    <>
      <path d="M24 16c9 0 14 4 14 10s-5 11-14 11-14-5-14-11 5-10 14-10z" fill="#e8a45f" />
      <path d="M24 16v21M17 18c-2 5-2 12 0 17M31 18c2 5 2 12 0 17" stroke="#c87f3d" />
      <path d="M24 16c0-3 1-5 3-6" stroke="#6f9a52" />
    </>
  ),
  옥수수: (
    <>
      <path d="M24 11c6 2 9 9 9 15 0 7-4 11-9 11s-9-4-9-11c0-6 3-13 9-15z" fill="#f0cf72" />
      <path d="M20 18l8 4M20 24l8 4M20 30l8 4" stroke="#cda842" />
      <path d="M15 22c-4 0-6 4-5 9 4 1 7-2 8-5M33 22c4 0 6 4 5 9-4 1-7-2-8-5" fill="#8fb36e" />
    </>
  ),
  딸기: (
    <>
      <path d="M24 18c7 0 11 4 10 9-1 6-6 11-10 11s-9-5-10-11c-1-5 3-9 10-9z" fill="#e0706c" />
      <path d="M19 17c2 2 3 3 5 3s3-1 5-3" fill="#8fb36e" />
      <path d="M24 14v3" />
      <path d="M21 24h.01M27 25h.01M24 30h.01M19 29h.01M29 30h.01" strokeWidth={2.2} stroke="#fae3df" />
    </>
  ),
};

/** 목록에 없는 작물은 새싹으로 */
const SPROUT = (
  <>
    <path d="M24 37V21" stroke="#6f9a52" />
    <path d="M24 24c-6 0-10-4-10-9 6-1 10 3 10 9z" fill="#9dc07a" />
    <path d="M24 21c0-6 4-10 10-9 0 5-4 9-10 9z" fill="#8fb36e" />
  </>
);

/** 작물 그림의 알맹이만. 다른 그림 안에 끼워 넣을 때 쓴다. */
export function cropGlyph(name: string): React.ReactNode {
  return CROP_ART[name.trim()] ?? SPROUT;
}

export function CropArt({ name, className }: { name: string } & ArtProps) {
  return (
    <Paper label={name} className={className}>
      {CROP_ART[name.trim()] ?? SPROUT}
    </Paper>
  );
}

/* ------------------------------------------------------------- 오늘 한 일 */

const WORK_ART: Record<string, React.ReactNode> = {
  planted: SPROUT,
  watered: (
    <>
      <path d="M24 11c5 6 9 11 9 16 0 5-4 9-9 9s-9-4-9-9c0-5 4-10 9-16z" fill="#bcd9ea" />
      <path d="M19 27c0 3 1 5 3 7" stroke="#eaf4fa" />
    </>
  ),
  fertilized: (
    <>
      <path d="M14 20h20l-2 16H16z" fill="#d9b584" />
      <path d="M13 16h22l-1 4H14z" fill="#c69a68" />
      <path d="M21 25c1 3 1 6 0 8M27 25c-1 3-1 6 0 8" stroke="#a87f52" />
    </>
  ),
  pruned: (
    <>
      <path d="M17 13l12 16M31 13L19 29" />
      <path d="M16 33a4 4 0 108 0 4 4 0 00-8 0zM24 33a4 4 0 108 0 4 4 0 00-8 0z" fill="#e4e0cf" />
    </>
  ),
  flowered: (
    <>
      <path d="M24 13c3 0 5 2 5 5 3-2 6-1 7 2s-1 6-4 6c2 2 2 6-1 7s-6-1-7-4c-1 3-4 5-7 4s-3-5-1-7c-3 0-5-3-4-6s4-4 7-2c0-3 2-5 5-5z" fill="#f0cf72" />
      <path d="M24 22a3 3 0 100 6 3 3 0 000-6z" fill="#e08573" />
    </>
  ),
  fruited: (
    <>
      <path d="M18 20c5-2 10-2 14 2 3 4 2 10-3 13s-12 1-14-4c-2-4 0-9 3-11z" fill="#e0796a" />
      <path d="M22 19c0-3 1-5 3-6" />
      <path d="M25 13c2-1 5 0 6 2-2 1-5 1-6-2z" fill="#8fb36e" />
    </>
  ),
  harvested: (
    <>
      <path d="M12 22h24l-3 14H15z" fill="#e4d3ad" />
      <path d="M12 22c2-5 6-8 12-8s10 3 12 8" />
      <path d="M20 26v8M28 26v8" stroke="#c0a97e" />
    </>
  ),
  problem: (
    <>
      <path d="M24 12l13 23H11z" fill="#f0cf72" />
      <path d="M24 21v7M24 31h.01" strokeWidth={2.2} />
    </>
  ),
  etc: (
    <>
      <path d="M16 13h16v22l-8-5-8 5z" fill="#cfe0ea" />
    </>
  ),
};

export function WorkArt({ type, className }: { type: string } & ArtProps) {
  const art = WORK_ART[type];
  if (!art) return null;
  return <Paper className={className}>{art}</Paper>;
}

/* ----------------------------------------------------------------- 풍경 */

/** 잘 키우셨어요 — 손으로 그린 하트 */
export function Heart({ className }: ArtProps) {
  return (
    <Paper className={className}>
      <path d="M24 36c-8-5-14-11-14-17 0-4 3-7 7-7 3 0 5 2 7 4 2-2 4-4 7-4 4 0 7 3 7 7 0 6-6 12-14 17z" fill="#e0796a" />
    </Paper>
  );
}

export function Cloud({ className }: ArtProps) {
  return (
    <Paper className={className}>
      <path d="M15 31c-3 0-5-2-5-5s2-5 5-4c0-4 3-7 7-7s7 3 7 6c4-1 7 1 7 5s-2 5-5 5z" fill="#f4f6ee" />
    </Paper>
  );
}

export function Tree({ className }: ArtProps) {
  return (
    <Paper className={className}>
      <path d="M24 9c5 0 8 3 9 7 4 1 6 4 5 8s-5 6-9 6H19c-4 0-8-2-8-6s2-7 6-8c1-4 3-7 7-7z" fill="#8fb36e" />
      <path d="M24 30v8" stroke="#9c7a4e" />
    </Paper>
  );
}

export function Mushroom({ className }: ArtProps) {
  return (
    <Paper className={className}>
      <path d="M11 25c0-7 6-12 13-12s13 5 13 12z" fill="#e0796a" />
      <path d="M20 25h8v8c0 2-2 4-4 4s-4-2-4-4z" fill="#f2ece0" />
      <path d="M18 19h.01M26 17h.01M31 21h.01" strokeWidth={2.4} stroke="#f7e6e2" />
    </Paper>
  );
}

export function Bee({ className }: ArtProps) {
  return (
    <Paper className={className}>
      <path d="M17 24c0-4 4-7 8-7s8 3 8 7-4 7-8 7-8-3-8-7z" fill="#f0cf72" />
      <path d="M24 17v14M29 18c0 5 0 9-1 12" />
      <path d="M22 16c-3-4-8-5-9-2s2 6 6 6M27 16c3-4 8-5 9-2s-2 6-6 6" fill="#f4f6ee" />
    </Paper>
  );
}

/* ------------------------------------------------- 풍경에 세우는 것들 */

/** 창고 — 작물일지로 들어가는 문 */
export function Shed({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true"
      fill="none" stroke={LINE} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 30 32 13l24 17v26H8z" fill="#e6d2b4" />
      <path d="M6 31 32 11l26 20" fill="#b9815c" />
      <path d="M6 31 32 11l26 20H6z" fill="#c08a62" />
      <path d="M24 56V40h16v16z" fill="#9c6f4e" />
      <path d="M32 40v16" strokeWidth={1.3} />
      <path d="M14 36h8v7h-8z" fill="#cfe3ee" />
      <path d="M42 36h8v7h-8z" fill="#cfe3ee" />
    </svg>
  );
}

/** 대문과 길 — 친구농장으로 나가는 쪽 */
export function Gate({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true"
      fill="none" stroke={LINE} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 56V26h24v30" fill="#efe4cd" />
      <path d="M16 26h32l-4-7H20z" fill="#9dc07a" />
      <path d="M20 34h24M20 42h24" strokeWidth={1.3} />
      <path d="M32 26v30" strokeWidth={1.3} />
      <path d="M12 56h40" />
    </svg>
  );
}

/** 집 — 내 정보 */
export function Cottage({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} style={style} aria-hidden="true"
      fill="none" stroke={LINE} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 32v24h40V32z" fill="#f3ead6" />
      <path d="M8 33 32 14l24 19z" fill="#d79a86" />
      <path d="M27 56V42h10v14z" fill="#b5795f" />
      <path d="M17 38h8v8h-8z" fill="#cfe3ee" />
      <path d="M41 38h7v8h-7z" fill="#cfe3ee" />
      <path d="M44 22v-6h4v10" fill="#d79a86" />
    </svg>
  );
}

/** 덤불 — 풀밭 가장자리에 늘어놓는다 */
export function Shrub({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 32 24" className={className} style={style} aria-hidden="true"
      fill="none" stroke={LINE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20c-1-7 4-12 12-12s13 5 12 12z" fill="#b98b63" />
      <path d="M9 20c0-4 3-7 7-7s7 3 7 7" strokeWidth={1.2} opacity={0.45} />
      <path d="M2 20h28" stroke="#7faa5b" strokeWidth={2.2} />
    </svg>
  );
}

/** 구름 한 조각 — 하늘에 흩어둔다 */
export function Puff({ className, style }: ArtProps) {
  return (
    <svg viewBox="0 0 48 24" className={className} style={style} aria-hidden="true"
      fill="none" stroke={LINE} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 20c-3 0-6-2-6-5s3-5 6-4c0-4 4-7 8-7s8 3 8 6c4-1 8 1 8 5s-3 5-6 5z" fill="#fbf7ea" />
    </svg>
  );
}
