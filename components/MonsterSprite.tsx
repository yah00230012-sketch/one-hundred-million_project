// 16x16 도트 몬스터 그림 (SVG). 같은 색 칸은 한 path로 묶어서 그려요.
import { MONSTER_PALETTE, type Monster } from "@/lib/monsters";

const cache = new Map<string, { color: string; d: string }[]>();

function paths(m: Monster) {
  const hit = cache.get(m.id);
  if (hit) return hit;
  const byColor = new Map<string, string>();
  m.sprite.forEach((row, y) =>
    [...row].forEach((c, x) => {
      const color = MONSTER_PALETTE[c];
      if (color) byColor.set(color, (byColor.get(color) ?? "") + `M${x} ${y}h1v1h-1z`);
    })
  );
  const list = [...byColor].map(([color, d]) => ({ color, d }));
  cache.set(m.id, list);
  return list;
}

export default function MonsterSprite({ monster, size = 6, className }: { monster: Monster; size?: number; className?: string }) {
  return (
    <svg
      width={16 * size}
      height={16 * size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      role="img"
      aria-label={monster.name}
      className={className}
    >
      {paths(monster).map((p) => (
        <path key={p.color} d={p.d} fill={p.color} />
      ))}
    </svg>
  );
}
