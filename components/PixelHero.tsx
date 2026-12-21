// 도트 용사 스프라이트. 처음에는 맨몸(장비 없음)이고, weaponId를 주면 손에 무기를 들어요.
// 색을 바꾸려면 PALETTE, 모양을 바꾸려면 BODY를 고치세요.
import { itemById, WEAPON_SPRITES } from "@/lib/gacha";

const PALETTE: Record<string, string> = {
  h: "#6b4226", // 머리카락
  k: "#1b2430", // 눈
  s: "#f5c7a0", // 피부
  t: "#6aa84f", // 옷
  T: "#4c8636", // 어두운 옷(허리띠)
  p: "#7a5c3b", // 바지
  n: "#3b2a1a", // 신발
};

const BODY = [
  "..hhhh..",
  ".hhhhhh.",
  ".hskksh.",
  ".ssssss.",
  "..ssss..",
  ".tttttt.",
  "stttttts",
  ".tttttt.",
  ".tTTTTt.",
  ".pppppp.",
  ".pp..pp.",
  ".nn..nn.",
  ".nn..nn.",
];

const W = 16; // 전체 폭(몸 8칸 + 양옆 여백)
const H = 13;
const PAD = 4;
const WEAPON_X = PAD + 7; // 오른손 위치 바로 옆에 무기를 붙여요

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
