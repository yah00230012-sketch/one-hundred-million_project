// 계산 로직 모음 (화면 코드와 분리). 금액 단위는 모두 '만원'입니다.
// 이 계산은 가정한 수익률로 굴려 본 '예상치'이며 수익을 보장하지 않아요.

import type { Settings, ScenarioKey, SavingRecord } from "./types";

/** 계산할 최대 기간(개월). 50년이 넘으면 '도달 어려움'으로 봐요. */
export const MAX_MONTHS = 600;

/** 연 수익률(%)을 '한 달 수익률'로 바꿉니다. 1년 복리가 연 수익률과 같아지게 계산해요. */
export function monthlyRate(annualPercent: number): number {
  return Math.pow(1 + annualPercent / 100, 1 / 12) - 1;
}

/**
 * 매달 같은 금액을 모으며 복리로 굴렸을 때, n개월 뒤 모이는 금액을 구합니다.
 * (이미 모은 돈은 계속 굴러가고, 저축은 매달 말에 넣는다고 가정해요.)
 */
export function futureValue(
  current: number,
  monthly: number,
  annualPercent: number,
  months: number
): number {
  const i = monthlyRate(annualPercent);
  if (i === 0) return current + monthly * months;
  const growth = Math.pow(1 + i, months);
  return current * growth + (monthly * (growth - 1)) / i;
}

/**
 * 목표 금액에 도달하는 데 걸리는 개월 수를 구합니다.
 * 이미 목표를 넘었으면 0, 50년 안에 못 가면 null을 돌려줘요.
 */
export function monthsToGoal(
  current: number,
  monthly: number,
  annualPercent: number,
  goal: number
): number | null {
  if (current >= goal) return 0;
  const i = monthlyRate(annualPercent);
  let balance = current;
  for (let n = 1; n <= MAX_MONTHS; n++) {
    balance = balance * (1 + i) + monthly;
    if (balance >= goal) return n;
  }
  return null;
}

/**
 * 정해진 기간(개월) 안에 목표를 이루려면 매달 얼마씩 모아야 하는지 구합니다.
 * 이미 현재 금액만으로 목표를 넘기면 0을 돌려줘요.
 */
export function requiredMonthly(
  current: number,
  goal: number,
  annualPercent: number,
  months: number
): number {
  if (months <= 0) return Math.max(0, goal - current);
  const i = monthlyRate(annualPercent);
  const growth = Math.pow(1 + i, months);
  const need = goal - current * growth; // 현재 돈이 불어난 뒤에도 모자란 금액
  if (need <= 0) return 0;
  if (i === 0) return need / months;
  return (need * i) / (growth - 1);
}

/** 설정에서 '목표 기간'을 개월 수로 바꿉니다. (년수 입력 또는 나이 입력 둘 다 지원) */
export function targetMonths(s: Settings): number {
  const years = s.periodMode === "age" ? s.targetAge - s.currentAge : s.years;
  return Math.max(1, Math.round(years * 12));
}

/** 개월 수만큼 지난 날짜를 돌려줍니다. (오늘 기준) */
export function addMonthsFromNow(months: number, now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth() + months, 1);
}

/** 한 시나리오의 계산 결과 */
export interface ScenarioResult {
  key: ScenarioKey;
  rate: number; // 연 수익률(%)
  months: number | null; // 목표까지 걸리는 개월 수 (null = 50년 넘음)
  date: Date | null; // 목표 도달 예상 시점
  requiredMonthly: number; // 목표 기간에 맞추려면 필요한 월 저축액
  finalAmount: number; // 목표 기간이 끝났을 때 예상 금액
}

/** 예금/적금/투자 세 시나리오를 한 번에 계산해서 비교할 수 있게 합니다. */
export function compareScenarios(s: Settings, now = new Date()): ScenarioResult[] {
  const period = targetMonths(s);
  const keys: ScenarioKey[] = ["deposit", "savings", "invest"];
  return keys.map((key) => {
    const rate = s.rates[key];
    const months = monthsToGoal(s.current, s.monthlySaving, rate, s.goal);
    return {
      key,
      rate,
      months,
      date: months === null ? null : addMonthsFromNow(months, now),
      requiredMonthly: requiredMonthly(s.current, s.goal, rate, period),
      finalAmount: futureValue(s.current, s.monthlySaving, rate, period),
    };
  });
}

/** 기록들을 더한 '지금까지 모은 총액'입니다. (처음 모은 금액 + 월별 기록 합계) */
export function totalSaved(s: Settings, records: SavingRecord[]): number {
  return s.current + records.reduce((sum, r) => sum + r.amount, 0);
}

/**
 * 기록에서 '월 평균 저축액'을 구합니다.
 * 기록이 없으면 설정한 월 저축 가능액을 대신 써요.
 */
export function averageMonthly(s: Settings, records: SavingRecord[]): number {
  if (records.length === 0) return s.monthlySaving;
  return records.reduce((sum, r) => sum + r.amount, 0) / records.length;
}

/**
 * 지금 페이스(월 평균 저축액)로 계속 모으면 언제 목표에 도달하는지 구합니다.
 * 도달이 어려우면 null을 돌려줘요.
 */
export function projectedDate(
  s: Settings,
  records: SavingRecord[],
  now = new Date()
): Date | null {
  const months = monthsToGoal(
    totalSaved(s, records),
    averageMonthly(s, records),
    s.rates[s.scenario],
    s.goal
  );
  return months === null ? null : addMonthsFromNow(months, now);
}

/** 진행률(0~100)을 구합니다. */
export function progressPercent(saved: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(100, Math.max(0, (saved / goal) * 100));
}

/** 마일스톤 금액 목록 (만원) */
export const MILESTONES = [1000, 3000, 5000, 10000];

/** 마일스톤마다 달성했는지 알려줍니다. */
export function milestoneStatus(saved: number): { amount: number; done: boolean }[] {
  return MILESTONES.map((amount) => ({ amount, done: saved >= amount }));
}

/** 월별 기록을 오래된 순으로 정렬해 '누적 금액' 점들을 만듭니다. (차트용) */
export function cumulativeSeries(
  s: Settings,
  records: SavingRecord[]
): { month: string; total: number }[] {
  const sorted = [...records].sort((a, b) => a.month.localeCompare(b.month));
  let total = s.current;
  return sorted.map((r) => {
    total += r.amount;
    return { month: r.month, total };
  });
}
