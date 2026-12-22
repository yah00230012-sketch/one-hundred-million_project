// 도트 용사 스프라이트. 기본 모습은 투구와 갑옷을 입은 용사이고, 무기는 뽑기로 얻어야 들 수 있어요.
// weaponId를 주면 오른손 옆에 그 무기(20x20 도트)를 그려요.
// 용사 한 칸 = 2x2 좌표, 무기 한 칸 = 1x1 좌표로 그려서 무기가 손에 쥐어진 크기로 보여요.
// 색을 바꾸려면 PALETTE, 모양을 바꾸려면 BODY를 고치세요.
import type { CSSProperties } from "react";
import "./hero-motion.css";
import WeaponSprite, { spritePaths } from "./WeaponSprite";
import { itemById, RARITY_COLOR, type Item } from "@/lib/gacha";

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
const HAND_X = (PAD + 10) * CELL; // 몸 오른쪽 끝 (여기서 팔이 뻗어 나가요)
const HAND_Y = TOP + 7 * CELL; // 손 높이

/**
 * 무기를 쥐는 방법.
 * - grip: 손잡이 점. 그림에서 가장 아래쪽 칸을 손잡이로 보고, 이 점을 중심으로 휘둘러요.
 * - minX: 그림에서 가장 왼쪽 칸. 이 칸이 몸에 닿도록 무기를 붙여요.
 */
interface Hold {
  grip: { x: number; y: number };
  minX: number;
}
const holdCache = new Map<string, Hold>();
function holdOf(item: Item): Hold {
  const hit = holdCache.get(item.id);
  if (hit) return hit;
  let low = 0;
  let lx = 0;
  let minX = 20;
  item.sprite.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === ".") return;
      minX = Math.min(minX, x);
      if (y >= low) {
        low = y;
        lx = x;
      }
    })
  );
  // 손잡이가 너무 오른쪽 끝이면 팔이 길어지니, 몸에서 8칸 안쪽으로 제한해요
  const h = { grip: { x: Math.min(lx + 0.5, minX + 8), y: Math.max(0, low - 1.5) }, minX };
  holdCache.set(item.id, h);
  return h;
}

// 베기 자국 점들: 손 위치를 중심으로 위쪽에서 앞쪽 아래로 둥글게 (좌표는 용사 그림 기준)
const SLASH = [
  [19, 3],
  [27, 2],
  [34, 5],
  [39, 11],
  [40, 19],
];

interface Props {
  size?: number; // 용사 한 칸의 화면 크기(px)
  weaponId?: string | null;
  /** 무기가 없어도 무기 자리를 비워 둬서, 장착할 때 용사 위치가 움직이지 않게 해요 */
  reserveWeapon?: boolean;
  /** 가만히 있을 때 숨 쉬듯 움직여요 (기본 켜짐) */
  idle?: boolean;
  /** true가 되면 무기를 휘두르는 공격 모션이 한 번 나와요 */
  attacking?: boolean;
}

export default function PixelHero({ size = 6, weaponId, reserveWeapon = false, idle = true, attacking = false }: Props) {
  const item = itemById(weaponId);
  const hold = item ? holdOf(item) : null;
  // 무기를 몸 바로 옆에 붙이고, 손잡이 점이 손 높이에 오게 해요
  const wx = hold ? HAND_X - hold.minX : 0; // 무기 그림 왼쪽 위의 위치
  const gx = hold ? wx + hold.grip.x : 0; // 손잡이 점의 실제 위치
  const gy = HAND_Y;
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
      className={`${idle ? "hero-idle" : ""} ${attacking ? "hero-attacking" : ""}`}
      style={{ overflow: "visible" }} // 휘두르는 무기가 그림 영역 밖으로 나가도 잘리지 않게
    >
      <g className="hero-bob">
        <g className="hero-lunge">
          {BODY.flatMap((row, y) =>
            [...row].map((c, x) =>
              PALETTE[c] ? (
                <rect key={`${x}-${y}`} x={(PAD + x) * CELL} y={TOP + y * CELL} width={CELL} height={CELL} fill={PALETTE[c]} />
              ) : null
            )
          )}
          {item && hold && (
            <>
              {/* 팔: 몸에서 손잡이까지 (윤곽선 - 갑옷 - 윤곽선 세 줄) */}
              <rect x={HAND_X - 2} y={gy - 3} width={gx - HAND_X + 2} height={2} fill={PALETTE.k} />
              <rect x={HAND_X - 2} y={gy - 1} width={gx - HAND_X + 2} height={2} fill={PALETTE.b} />
              <rect x={HAND_X - 2} y={gy + 1} width={gx - HAND_X + 2} height={2} fill={PALETTE.k} />
              {/* 무기: 손잡이 점을 원점으로 옮겨 두고, 그 점을 중심으로 회전/확대해요 */}
              <g transform={`translate(${gx} ${gy})`}>
                <g key={item.id} className="hero-weapon" data-rarity={item.rarity} style={{ "--rc": RARITY_COLOR[item.rarity] } as CSSProperties}>
                  <g className="hero-swing">
                    <g transform={`translate(${-hold.grip.x} ${-hold.grip.y})`}>
                      {spritePaths(item).map((p) => (
                        <path key={p.color} d={p.d} fill={p.color} />
                      ))}
                    </g>
                  </g>
                </g>
              </g>
              {/* 손: 무기를 쥔 위치에서 가만히 있어요 */}
              <rect x={gx - 2.5} y={gy - 2.5} width={5} height={5} fill={PALETTE.k} />
              <rect x={gx - 1.5} y={gy - 1.5} width={3} height={3} fill={PALETTE.s} />
            </>
          )}
        </g>
        {item && (
          <g className="hero-slash" style={{ "--rc": RARITY_COLOR[item.rarity] } as CSSProperties} aria-hidden="true">
            {SLASH.map(([x, y], i) => (
              <rect key={i} x={x} y={y} width={3} height={3} fill="#fff" stroke="var(--rc)" strokeWidth={1} style={{ animationDelay: `${0.18 + i * 0.07}s` }} />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
}

/** 무기만 따로 보여 주는 아이콘 (옛 이름 호환용). 새 코드는 WeaponSprite를 바로 쓰세요. */
export function WeaponIcon({ itemId, size = 6 }: { itemId: string; size?: number }) {
  const item = itemById(itemId);
  return item ? <WeaponSprite item={item} size={size} /> : null;
}
