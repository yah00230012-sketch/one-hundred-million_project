// 앱 전체에서 쓰는 타입 정의 (금액 단위는 모두 '만원')

/** 저축/투자 시나리오 종류 */
export type ScenarioKey = "deposit" | "savings" | "invest";

/** 시나리오별 연 수익률(%) 가정값 */
export type Rates = Record<ScenarioKey, number>;

/** 시작 설정 화면에서 입력하는 값 */
export interface Settings {
  income: number; // 월 소득
  monthlySaving: number; // 월 저축 가능액
  current: number; // 현재 모은 금액
  goal: number; // 목표 금액 (기본 10,000만원 = 1억)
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

export const DEFAULT_RATES: Rates = { deposit: 3, savings: 4, invest: 6 };

export const DEFAULT_SETTINGS: Settings = {
  income: 250,
  monthlySaving: 100,
  current: 0,
  goal: 10000,
  periodMode: "years",
  years: 5,
  currentAge: 27,
  targetAge: 32,
  scenario: "savings",
  rates: DEFAULT_RATES,
};
