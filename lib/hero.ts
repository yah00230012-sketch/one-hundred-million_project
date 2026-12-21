// 설문 답변으로 '용사 직업'과 '응원 요정의 말'을 정해 주는 함수들
// (결과 화면 "원정 계획서"에서 가져다 쓰세요.)

import type { Enemy, Settings } from "./types";

/** 용사 직업 한 줄 정보 */
export interface HeroClass {
  title: string; // 예: 신중한 방패 용사
  desc: string; // 한 줄 설명
}

/** 모험 성향에 따라 용사 직업을 정해 줍니다. */
export function heroClass(s: Pick<Settings, "riskStyle">): HeroClass {
  switch (s.riskStyle) {
    case "safe":
      return { title: "신중한 방패 용사", desc: "잃지 않는 것이 먼저! 단단하게 한 걸음씩 가는 타입이에요." };
    case "bold":
      return { title: "대담한 모험가", desc: "위험도 기회로 보는 타입. 대신 체력(손실 감당)을 잘 챙겨야 해요." };
    default:
      return { title: "균형 잡힌 검 용사", desc: "안전과 도전 사이에서 균형을 잡는 타입이에요." };
  }
}

/** 모험 성향·돈 묶기 가능 여부에 맞는 시나리오(예금/적금/투자)를 추천합니다. */
export function recommendScenario(s: Pick<Settings, "riskStyle" | "lockOk">): "deposit" | "savings" | "invest" {
  if (s.riskStyle === "bold") return "invest";
  if (s.riskStyle === "safe") return "deposit";
  return s.lockOk ? "savings" : "deposit";
}

/** 월 소득에서 고정 지출과 빚 상환액을 뺀, 자유롭게 쓸 수 있는 금액(만원)입니다. */
export function freeMoney(s: Pick<Settings, "income" | "fixedExpense" | "hasDebt" | "debtMonthly">): number {
  return Math.max(0, s.income - s.fixedExpense - (s.hasDebt ? s.debtMonthly : 0));
}

const FAIRY: Record<Enemy, { tone: string; lines: string[] }> = {
  will: {
    tone: "다정하게 토닥토닥",
    lines: ["괜찮아요, 오늘 한 번이면 충분해요!", "작게 시작해도 모이면 커져요. 제가 옆에 있을게요."],
  },
  knowledge: {
    tone: "차근차근 설명",
    lines: ["모르는 건 부끄러운 게 아니에요. 하나씩 알려 줄게요!", "오늘의 한 가지: 복리는 '이자에도 이자가 붙는 것'이에요."],
  },
  income: {
    tone: "현실적인 응원",
    lines: ["소득이 작아도 비율이 중요해요. 조금씩 늘려 봐요!", "수입을 키우는 것도 훌륭한 모험이에요."],
  },
  spending: {
    tone: "단호한 감시자",
    lines: ["잠깐! 그 지름길은 마왕 '탕진'의 함정이에요!", "사기 전에 하루만 기다려 보기. 약속!"],
  },
};

/** 가장 큰 적에 따라 응원 요정의 말투(소개 + 대사)를 돌려줍니다. */
export function fairySays(enemy: Enemy): { tone: string; lines: string[] } {
  return FAIRY[enemy] ?? FAIRY.spending;
}
