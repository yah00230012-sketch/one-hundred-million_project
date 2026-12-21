// 20x20 도트 무기 그림 (SVG). 같은 색 칸은 한 path로 묶어서 가볍게 그려요.
import { WEAPON_PALETTE, type Item } from "@/lib/weapons";

const cache = new Map<string, { color: string; d: string }[]>();

/** 도트 문자열 배열을 '색 → path 데이터' 목록으로 바꿔요. (한 번 만들면 재사용) */
export function spritePaths(item: Item): { color: string; d: string }[] {
  const hit = cache.get(item.id);
  if (hit) return hit;
  const byColor = new Map<string, string>();
  item.sprite.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const color = WEAPON_PALETTE[c];
      if (color) byColor.set(color, (byColor.get(color) ?? "") + `M${x} ${y}h1v1h-1z`);
    })
  );
  const paths = [...byColor].map(([color, d]) => ({ color, d }));
  cache.set(item.id, paths);
  return paths;
}

interface Props {
  item: Item;
  size?: number; // 도트 한 칸의 화면 크기(px)
  className?: string;
}

export default function WeaponSprite({ item, size = 6, className }: Props) {
  return (
    <svg
      width={20 * size}
      height={20 * size}
      viewBox="0 0 20 20"
      shapeRendering="crispEdges"
      role="img"
      aria-label={item.name}
      className={className}
      style={{ imageRendering: "pixelated" }}
    >
      {spritePaths(item).map((p) => (
        <path key={p.color} d={p.d} fill={p.color} />
      ))}
    </svg>
  );
}
