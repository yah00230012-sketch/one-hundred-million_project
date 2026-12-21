// 도트 용사 스프라이트. 기본 모습은 투구와 갑옷을 입은 용사이고, 무기는 뽑기로 얻어야 들 수 있어요.
// weaponId를 주면 오른손 옆에 그 무기(20x20 도트)를 그려요.
// 용사 한 칸 = 2x2 좌표, 무기 한 칸 = 1x1 좌표로 그려서 무기가 손에 쥐어진 크기로 보여요.
// 색을 바꾸려면 PALETTE, 모양을 바꾸려면 BODY를 고치세요.
import WeaponSprite, { spritePaths } from "./WeaponSprite";
import { itemById } from "@/lib/gacha";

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

const CELL = 2; // 용사 한 칸의 좌표 크기
const PAD = 2; // 왼쪽 여백(칸)
const TOP = 4; // 위쪽 여백(좌표) - 무기가 머리보다 위로 올라갈 수 있어요
const BODY_W = (PAD + 12) * CELL; // 용사만 있을 때 폭
const WIDE_W = BODY_W + 20 + 2; // 무기 자리까지 포함한 폭
const H = 13 * CELL + TOP;
const WEAPON_X = (PAD + 10) * CELL + 2; // 오른손 바로 옆
const WEAPON_Y = TOP + 6 * CELL - 15; // 무기 손잡이가 손 높이에 오도록

interface Props {
  size?: number; // 용사 한 칸의 화면 크기(px)
  weaponId?: string | null;
  /** 무기가 없어도 무기 자리를 비워 둬서, 장착할 때 용사 위치가 움직이지 않게 해요 */
  reserveWeapon?: boolean;
}

export default function PixelHero({ size = 6, weaponId, reserveWeapon = false }: Props) {
  const item = itemById(weaponId);
  const w = item || reserveWeapon ? WIDE_W : BODY_W;
  const unit = size / CELL; // 좌표 1칸의 화면 크기
  return (
    <svg
      width={w * unit}
      height={H * unit}
      viewBox={`0 0 ${w} ${H}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={item ? `도트 용사 (${item.name} 장착)` : "도트 용사"}
    >
      {BODY.flatMap((row, y) =>
        [...row].map((c, x) =>
          PALETTE[c] ? (
            <rect key={`${x}-${y}`} x={(PAD + x) * CELL} y={TOP + y * CELL} width={CELL} height={CELL} fill={PALETTE[c]} />
          ) : null
        )
      )}
      {item && (
        <g transform={`translate(${WEAPON_X} ${WEAPON_Y})`}>
          {spritePaths(item).map((p) => (
            <path key={p.color} d={p.d} fill={p.color} />
          ))}
        </g>
      )}
    </svg>
  );
}

/** 무기만 따로 보여 주는 아이콘 (옛 이름 호환용). 새 코드는 WeaponSprite를 바로 쓰세요. */
export function WeaponIcon({ itemId, size = 6 }: { itemId: string; size?: number }) {
  const item = itemById(itemId);
  return item ? <WeaponSprite item={item} size={size} /> : null;
}
