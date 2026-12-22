// AI 상담에서 쓰는 공통 값과, 사용자의 계획·기록을 글로 요약하는 함수

import {
  averageMonthly,
  compareScenarios,
  milestoneStatus,
  progressPercent,
  projectedDate,
  targetMonths,
  totalSaved,
} from "@/lib/calc";
import { currentMonthKey, formatMan, formatMonths, formatYearMonth } from "@/lib/format";
import { fairySays, freeMoney, heroClass } from "@/lib/hero";
import { SCENARIO_LABEL, type Enemy, type Habit, type Job, type RiskStyle, type SavingRecord, type Settings } from "@/lib/types";

/** 채팅 메시지 한 줄 */
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  /** 화면 말풍선에만 보여 줄 짧은 글 (주제 버튼용). 서버로는 content만 쓰여요. */
  label?: string;
  /** 오류 안내 말풍선이면 true. 다음 질문을 보낼 때 대화 기록에서 빼요. */
  error?: boolean;
}

/** 서버가 받아 줄 최대 길이 (너무 긴 요청 방지) */
export const MAX_MESSAGES = 20;
export const MAX_CHARS = 2000;
export const MAX_PLAN_CHARS = 4000;

const JOB_LABEL: Record<Job, string> = {
  worker: "직장인",
  jobseeker: "취업 준비생",
  student: "학생",
  freelancer: "프리랜서",
  etc: "기타",
};
const RISK_LABEL: Record<RiskStyle, string> = { safe: "안전 우선", mid: "균형", bold: "도전적" };
const HABIT_LABEL: Record<Habit, string> = { beginner: "저축 초보", mid: "보통", pro: "저축 고수" };
const ENEMY_LABEL: Record<Enemy, string> = {
  will: "꾸준히 하는 의지가 약한 것",
  knowledge: "금융 지식이 부족한 것",
  income: "소득이 적은 것",
  spending: "충동적인 지출",
};

/** 이름처럼 사용자가 직접 쓴 글자는 한 줄로, 짧게 정리해서 넣어요. */
function clean(text: string, max = 20): string {
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}

/**
 * 사용자의 설정·기록·계산 결과를 AI가 읽을 수 있는 글로 바꿉니다.
 * 숫자는 앱이 이미 계산한 값을 그대로 넘겨요. AI가 직접 계산하지 않아요.
 */
export function buildPlanSummary(s: Settings, records: SavingRecord[] = []): string {
  const results = compareScenarios(s);
  const saved = totalSaved(s, records);
  const free = freeMoney(s);
  const thisMonthKey = currentMonthKey();
  const thisMonth = records.filter((r) => r.month === thisMonthKey).reduce((sum, r) => sum + r.amount, 0);
  const done = milestoneStatus(saved).filter((m) => m.done);
  const next = milestoneStatus(saved).find((m) => !m.done);
  const pace = projectedDate(s, records);
  const name = clean(s.name);

  const lines: string[] = ["[사용자 정보]"];
  if (name) lines.push(`- 이름: ${name}`);
  lines.push(
    `- 직업: ${JOB_LABEL[s.job]}`,
    `- 모험 성향(위험 감수): ${RISK_LABEL[s.riskStyle]} (${heroClass(s).title})`,
    `- 저축 습관: ${HABIT_LABEL[s.habit]}`,
    `- 가장 큰 어려움: ${ENEMY_LABEL[s.enemy]}`,
    `- 돈을 한동안 묶어 둬도 되는지: ${s.lockOk ? "가능" : "어려움"}`
  );

  lines.push(
    "",
    "[돈 상황]",
    `- 월 소득 ${formatMan(s.income)}, 월 고정 지출 ${formatMan(s.fixedExpense)}`,
    `- 빚: ${s.hasDebt ? `있음 (월 ${formatMan(s.debtMonthly)} 상환)` : "없음"}`,
    `- 고정 지출과 빚을 뺀 자유 금액: 월 ${formatMan(free)}`,
    `- 계획한 월 저축: ${formatMan(s.monthlySaving)}` + (s.monthlySaving > free ? " (자유 금액보다 많아서 빠듯함)" : "")
  );

  lines.push(
    "",
    "[진척 상황]",
    `- 목표: ${formatMan(s.goal)}, 목표 기간: ${formatMonths(targetMonths(s))}`,
    `- 지금까지 모은 금액: ${formatMan(saved)} (진행률 ${progressPercent(saved, s.goal).toFixed(1)}%)`,
    `- 저축 기록 ${records.length}개월분, 월 평균 ${formatMan(averageMonthly(s, records))}` +
      (records.length === 0 ? " (기록이 없어 계획값을 쓴 것)" : ""),
    `- 이번 달 저축: ${formatMan(thisMonth)} / 계획 ${formatMan(s.monthlySaving)}` +
      (thisMonth >= s.monthlySaving ? " (달성)" : " (아직 못 채움)"),
    `- 달성한 마일스톤: ${done.length ? done.map((m) => formatMan(m.amount)).join(", ") : "아직 없음"}` +
      (next ? `, 다음 마일스톤: ${formatMan(next.amount)}` : ""),
    `- 지금 페이스로 계속하면 목표 도달: ${pace ? formatYearMonth(pace) : "50년 넘게 걸림"}`
  );

  // 최근 12개월 기록만 넘겨서 길이를 줄여요
  const recent = [...records].sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12);
  if (recent.length > 0) {
    lines.push("- 최근 월별 기록: " + recent.map((r) => `${r.month} ${formatMan(r.amount)}`).join(", "));
  }

  lines.push("", `[시나리오 비교] (선택한 시나리오: ${SCENARIO_LABEL[s.scenario]})`);
  for (const r of results) {
    const when =
      r.months === null ? "50년 넘게 걸림" : r.months === 0 ? "이미 달성" : `${formatYearMonth(r.date!)} (${formatMonths(r.months)} 뒤)`;
    lines.push(
      `- ${SCENARIO_LABEL[r.key]}(연 ${r.rate}%): 목표 도달 ${when}, 기간 안에 맞추려면 월 ${formatMan(r.requiredMonthly)} 필요`
    );
  }

  lines.push("", `[권장 말투] ${fairySays(s.enemy).tone}`);
  return lines.join("\n");
}
