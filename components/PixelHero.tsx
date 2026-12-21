// 도트 용사 스프라이트 (12x13 칸). 글자 한 칸이 도트 한 개예요.
// 색을 바꾸려면 PALETTE, 모양을 바꾸려면 ROWS를 고치세요.

const PALETTE: Record<string, string> = {
  r: "#d9363e", // 투구 깃털
  k: "#1b2430", // 윤곽선
  h: "#9aa5b1", // 투구
  s: "#f5c7a0", // 얼굴
  b: "#2f6fd0", // 갑옷
  B: "#1d4a96", // 어두운 갑옷
  y: "#f2b705", // 금장식
  w: "#e8eef5", // 칼날
  n: "#7a4b2a", // 가죽
};

const ROWS = [
  "....rr....w.",
  "...kkkk...w.",
  "..khhhhk..w.",
  "..ksksskk.w.",
  "..kssssk.kw.",
  "..kbbbbbkyy.",
  ".kbbyybbbkn.",
  ".kbbbbbbbk..",
  "..kbbbbbk...",
  "..kBBkBBk...",
  "..kBBkBBk...",
  "..knnknnk...",
  "..kkk.kkk...",
];

export default function PixelHero({ size = 6 }: { size?: number }) {
  const w = ROWS[0].length;
  return (
    <svg
      width={w * size}
      height={ROWS.length * size}
      viewBox={`0 0 ${w} ${ROWS.length}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="도트 용사"
    >
      {ROWS.flatMap((row, y) =>
        [...row].map((c, x) =>
          PALETTE[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[c]} /> : null
        )
      )}
    </svg>
  );
}
