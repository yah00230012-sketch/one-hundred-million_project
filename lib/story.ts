// 오프닝 스토리와 퀘스트 문구 (이야기는 오리지널)

/** 오프닝 대사. 탭하면 한 장씩 넘어가요. */
export const OPENING: string[] = [
  "옛날 옛적, 푼돈 왕국에 '월급'이라는 보물이 매달 내려왔어요. 하지만 보물은 늘 며칠 만에 사라졌죠.",
  "범인은 마왕 '탕진'. 그는 왕국 곳곳에 '충동구매'와 '월세'의 함정을 놓았어요.",
  "마왕성은 멀고 높아요. 성에 쌓인 금화는 정확히 1억. 그걸 되찾아야 왕국이 다시 살아나요.",
  "그때, 이제 막 사회에 나온 초보 용사가 마을 입구에 서 있었어요. 바로 당신이에요.",
  "먼저 용사의 이름과 여행 준비물을 알려 주세요. 길을 안내할게요.",
];

export const JOB_LABEL = {
  worker: "직장인",
  jobseeker: "취준생",
  student: "학생",
  freelancer: "프리랜서",
  etc: "기타",
} as const;

export const RISK_LABEL = {
  safe: "안전한 길",
  mid: "가끔은 지름길",
  bold: "과감한 모험",
} as const;

export const HABIT_LABEL = { beginner: "초보", mid: "중수", pro: "고수" } as const;

export const ENEMY_LABEL = {
  will: "의지 부족",
  knowledge: "모르는 것",
  income: "적은 소득",
  spending: "지출 통제",
} as const;
