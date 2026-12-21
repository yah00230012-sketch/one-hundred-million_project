import { formatMan } from "@/lib/format";

interface Props {
  start: number; // 시작 금액
  series: { month: string; total: number }[];
  goal: number;
}

// 누적 금액을 꺾은선으로 그리는 간단한 SVG 차트
export default function AccumChart({ start, series, goal }: Props) {
  const W = 340;
  const H = 160;
  const pad = { l: 8, r: 8, t: 12, b: 20 };
  const pts = [{ month: "시작", total: start }, ...series];
  const max = Math.max(goal, ...pts.map((p) => p.total));
  const x = (i: number) =>
    pad.l + (pts.length === 1 ? 0 : (i / (pts.length - 1)) * (W - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = pts.map((p, i) => `${x(i)},${y(p.total)}`).join(" ");
  const last = pts[pts.length - 1];

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="누적 저축액 차트">
        <line x1={pad.l} x2={W - pad.r} y1={y(goal)} y2={y(goal)} stroke="#f59e0b" strokeDasharray="4 3" />
        <text x={W - pad.r} y={y(goal) - 3} textAnchor="end" fontSize="10" fill="#b45309">
          목표 {formatMan(goal)}
        </text>
        <line x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="#e5e7eb" />
        {pts.length > 1 && <polyline points={line} fill="none" stroke="#2563eb" strokeWidth="2.5" />}
        {pts.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.total)} r="3.5" fill="#2563eb" />
        ))}
        <text x={x(0)} y={H - 6} fontSize="10" fill="#9ca3af">
          시작
        </text>
        {pts.length > 1 && (
          <text x={x(pts.length - 1)} y={H - 6} fontSize="10" fill="#9ca3af" textAnchor="end">
            {last.month}
          </text>
        )}
      </svg>
    </div>
  );
}
