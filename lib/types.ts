// 앱 전체에서 쓰는 타입 정의 (금액 단위는 모두 '만원')

/** 저축/투자 시나리오 종류 */
export type ScenarioKey = "deposit" | "savings" | "invest";

/** 시나리오별 연 수익률(%) 가정값 */
export type Rates = Record<ScenarioKey, number>;

/** 모험 성향: 위험(원금 손실 가능)을 얼마나 감수할지 */
export type RiskStyle = "safe" | "mid" | "bold";
/** 지금까지의 저축 실력 */
export type Habit = "beginner" | "mid" | "pro";
/** 가장 큰 적 (응원 요정의 말투를 정해요) */
export type Enemy = "will" | "knowledge" | "income" | "spending";
/** 직업 */
export type Job = "worker" | "jobseeker" | "student" | "freelancer" | "etc";

/** 시작 설정 화면에서 입력하는 값 */
export interface Settings {
  // --- 퀘스트 설문에서 받는 값 ---
  name: string; // 용사 이름(닉네임)
  job: Job; // 직업
  fixedExpense: number; // 월 고정 지출
  hasDebt: boolean; // 빚이 있는지
  debtMonthly: number; // 빚 월 상환액
  riskStyle: RiskStyle; // 모험 성향
  lockOk: boolean; // 돈을 한동안 묶어 둬도 되는지
  habit: Habit; // 저축 습관
  enemy: Enemy; // 가장 큰 적
  // --- 계산에 쓰는 값 ---
  income: number; // 월 소득
  monthlySaving: number; // 월 저축 가능액
  current: number; // 현재 모은 금액
  goal: number; // 목표 금액 (항상 1억으로 고정)
  periodMode: "years" | "age"; // 목표 기간을 '년수'로 줄지 '나이'로 줄지
  years: number; // 목표 기간(년)
  currentAge: number; // 현재 나이
  targetAge: number; // 목표 나이
  scenario: ScenarioKey; // 선택한 시나리오
  rates: Rates; // 연 수익률(%) 가정값
}

/** 월별 저축 기록 한 줄 */
export interface SavingRecord {
  id: string;
  month: string; // 'YYYY-MM'
  amount: number; // 그 달에 모은 금액(만원)
}

export const SCENARIO_LABEL: Record<ScenarioKey, string> = {
  deposit: "예금",
  savings: "적금",
  invest: "투자",
};

/** 목표 금액은 1억으로 고정 (만원 단위) */
export const GOAL_AMOUNT = 10000;

export const DEFAULT_RATES: Rates = { deposit: 3, savings: 4, invest: 6 };

export const DEFAULT_SETTINGS: Settings = {
  name: "",
  job: "worker",
  fixedExpense: 80,
  hasDebt: false,
  debtMonthly: 0,
  riskStyle: "mid",
  lockOk: true,
  habit: "beginner",
  enemy: "spending",
  income: 250,
  monthlySaving: 100,
  current: 0,
  goal: GOAL_AMOUNT,
  periodMode: "years",
  years: 5,
  currentAge: 27,
  targetAge: 32,
  scenario: "savings",
  rates: DEFAULT_RATES,
};
