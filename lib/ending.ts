// 1억 달성(엔딩) 판정

import type { SavingRecord, Settings } from "./types";
import { totalSaved } from "./calc";

export interface GoalInfo {
  reached: boolean; // 목표 금액에 도달했는지
  total: number; // 지금까지 모은 총액(만원)
  reachedMonth: string | null; // 처음 목표를 넘긴 달 'YYYY-MM' (기록에서 찾을 수 없으면 null)
  months: number | null; // 첫 기록부터 달성까지 걸린 개월 수
}

/** 'YYYY-MM' 두 달 사이의 개월 수 (같은 달이면 1) */
function monthSpan(from: string, to: string): number {
  const [fy, fm] = from.split("-").map(Number);
  const [ty, tm] = to.split("-").map(Number);
  return (ty - fy) * 12 + (tm - fm) + 1;
}

/** 목표 금액 도달 여부와, 몇 달 만에 달성했는지 구합니다. */
export function goalInfo(s: Settings, records: SavingRecord[]): GoalInfo {
  const total = totalSaved(s, records);
  const reached = s.goal > 0 && total >= s.goal;
  if (!reached) return { reached, total, reachedMonth: null, months: null };
  const sorted = [...records].sort((a, b) => a.month.localeCompare(b.month));
  let sum = s.current;
  let reachedMonth: string | null = null;
  for (const r of sorted) {
    sum += r.amount;
    if (sum >= s.goal) {
      reachedMonth = r.month;
      break;
    }
  }
  const months = reachedMonth && sorted.length > 0 ? monthSpan(sorted[0].month, reachedMonth) : null;
  return { reached, total, reachedMonth, months };
}
