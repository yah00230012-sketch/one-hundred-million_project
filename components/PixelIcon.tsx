// 작은 도트 아이콘 모음 (이모지 대신 앱 분위기에 맞게 도트로 그려요)
// 모양을 바꾸려면 ICONS의 문자열을, 색을 바꾸려면 PALETTE를 고치세요.

const PALETTE: Record<string, string> = {
  k: "#1b1b2a", // 윤곽선
  y: "#ffcc33", // 금색
  Y: "#c98a1a", // 어두운 금색
  o: "#e8934b", // 주황(점선)
  s: "#fffdf2", // 하양
  b: "#a86a32", // 나무
  B: "#6b4222", // 어두운 나무
};

export type IconName = "ticket" | "chest" | "chestOpen" | "coin";

const ICONS: Record<IconName, string[]> = {
  ticket: [
    "..kkkkkkkkkk..",
    ".kyyyyoyyyyyk.",
    "kyyyyyoyyssyyk",
    "kyyyyyoyysssyk",
    "kyyyyyoyyssyyk",
    ".kyyyyoyyyyyk.",
    "..kkkkkkkkkk..",
  ],
  coin: [
    "..kkkk..",
    ".kyyyyk.",
    "kyyYYyyk",
    "kyYyyyyk",
    "kyYyyyyk",
    "kyyYYyyk",
    ".kyyyyk.",
    "..kkkk..",
  ],
  chest: [
    "...kkkkkkkkkk...",
    "..kbbbbbbbbbbk..",
    ".kbbbbbbbbbbbbk.",
    ".kyyyyyyyyyyyyk.",
    ".kkkkkkyykkkkkk.",
    ".kbbbbbyybbbbbk.",
    ".kbbbbbYYbbbbbk.",
    ".kbbbbbbbbbbbbk.",
    ".kBBBBBBBBBBBBk.",
    ".kyBBBBBBBBBByk.",
    ".kkkkkkkkkkkkkk.",
  ],
  chestOpen: [
    "..kkkkkkkkkkkk..",
    ".kbbbbbbbbbbbbk.",
    ".kbyyyyyyyyyybk.",
    ".kbbbbbbbbbbbbk.",
    "..kkkkkkkkkkkk..",
    "..s.ssyyyyss.s..",
    ".kYyyssyyssyyYk.",
    ".kkkkkkkkkkkkkk.",
    ".kbbbbbbbbbbbbk.",
    ".kyyyyyyyyyyyyk.",
    ".kBBBBBBBBBBBBk.",
    ".kkkkkkkkkkkkkk.",
  ],
};

interface Props {
  name: IconName;
  size?: number; // 도트 한 칸의 화면 크기(px)
  className?: string;
}

export default function PixelIcon({ name, size = 3, className }: Props) {
  const rows = ICONS[name];
  const w = rows[0].length;
  return (
    <svg
      width={w * size}
      height={rows.length * size}
      viewBox={`0 0 ${w} ${rows.length}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      style={{ display: "inline-block", verticalAlign: "middle" }}
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) =>
          PALETTE[c] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETTE[c]} /> : null
        )
      )}
    </svg>
  );
}
