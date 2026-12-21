// 도트 용사 스프라이트. 기본 모습은 투구와 갑옷을 입은 용사이고, 무기는 뽑기로 얻어야 들 수 있어요.
// weaponId를 주면 오른손 옆에 그 무기를 그려요.
// 색을 바꾸려면 PALETTE, 모양을 바꾸려면 BODY를 고치세요.
import { itemById, WEAPON_SPRITES } from "@/lib/gacha";

const PALETTE: Record<string, string> = {
  r: "#d9363e", // 투구 깃털
  k: "#1b2430", // 윤곽선
  h: "#9aa5b1", // 투구
  s: "#f5c7a0", // 얼굴
  b: "#2f6fd0", // 갑옷
  B: "#1d4a96", // 어두운 갑옷
  y: "#f2b705", // 금장식
  n: "#7a4b2a", // 가죽
};

const BODY = [
  "....rr......",
  "...kkkk.....",
  "..khhhhk....",
  "..ksksskk...",
  "..kssssk....",
  "..kbbbbbk...",
  ".kbbyybbbk..",
  ".kbbbbbbbk..",
  "..kbbbbbk...",
  "..kBBkBBk...",
  "..kBBkBBk...",
  "..knnknnk...",
  "..kkk.kkk...",
];

const W = 14; // 전체 폭(몸 12칸 + 무기 자리)
const H = 13;
const PAD = 1; // 왼쪽 여백
const WEAPON_X = PAD + 10; // 오른손 바로 옆에 무기를 붙여요

const WEAPON_PALETTE = { g: "#7a4b2a", c: "#f2b705", s: "#e8eef5" } as const;

/** 무기 도트 칸들 (공용). originX/Y에서 시작해서 그려요. */
function weaponRects(weaponId: string, originX: number, originY: number) {
  const item = itemById(weaponId);
  if (!item) return null;
  const sprite = WEAPON_SPRITES[item.type];
  return sprite.flatMap((row, y) =>
    [...row].map((c, x) => {
      if (c === ".") return null;
      const fill = c === "a" ? item.color : WEAPON_PALETTE[c as keyof typeof WEAPON_PALETTE];
      return <rect key={`w${x}-${y}`} x={originX + x} y={originY + y} width="1" height="1" fill={fill} />;
    })
  );
}

export default function PixelHero({ size = 6, weaponId }: { size?: number; weaponId?: string | null }) {
  return (
    <svg
      width={W * size}
      height={H * size}
      viewBox={`0 0 ${W} ${H}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="도트 용사"
    >
      {BODY.flatMap((row, y) =>
        [...row].map((c, x) =>
          PALETTE[c] ? <rect key={`${x}-${y}`} x={PAD + x} y={y} width="1" height="1" fill={PALETTE[c]} /> : null
        )
      )}
      {weaponId ? weaponRects(weaponId, WEAPON_X, 0) : null}
    </svg>
  );
}

/** 무기만 따로 보여 주는 아이콘 (장비 목록, 뽑기 결과용) */
export function WeaponIcon({ itemId, size = 6, dim = false }: { itemId: string; size?: number; dim?: boolean }) {
  const item = itemById(itemId);
  if (!item) return null;
  return (
    <svg
      width={3 * size}
      height={9 * size}
      viewBox="0 0 3 9"
      shapeRendering="crispEdges"
      role="img"
      aria-label={item.name}
      style={dim ? { filter: "brightness(0)", opacity: 0.25 } : undefined}
    >
      {weaponRects(itemId, 0, 0)}
    </svg>
  );
}
