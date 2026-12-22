// 이달의 몬스터 데이터와 전투 규칙
// - 매달 몬스터 한 마리가 나타나요. 몬스터 체력 = 그 달의 목표 월 저축액.
// - 그 달에 기록한 저축액만큼 체력이 깎이고, 목표 이상 모으면 물리쳐요. (뽑기권 조건과 같아요)
// - 마왕 '탕진'은 1억을 모았을 때 엔딩에서만 만날 수 있어요.

export interface Monster {
  id: string;
  name: string;
  taunt: string; // 맞서 싸울 때 하는 말
  win: string; // 물리쳤을 때 하는 말
  sprite: string[]; // 16x16 도트 (. = 빈칸, 글자 = MONSTER_PALETTE 색)
}

export const MONSTER_PALETTE: Record<string, string> = {
  k: "#1b1b2a",
  w: "#ffffff",
  g: "#5fd16b",
  G: "#2f8a3d",
  r: "#e8434b",
  R: "#9e2530",
  y: "#ffcc33",
  c: "#9cecff",
  p: "#b05cff",
  P: "#7a35c9",
  d: "#4b5161",
};

export const MONSTERS: Monster[] = [
  {
    id: "impulse_slime",
    name: "충동구매 슬라임",
    taunt: "말랑말랑~ 그거 지금 사야 해! 장바구니에 담기만 해도 행복하잖아?",
    win: "슬라임이 퐁! 하고 터졌어요. 장바구니가 텅 비었어요.",
    sprite: [
      "................",
      "................",
      "................",
      "......kkkk......",
      "....kkggggkk....",
      "...kggggggggk...",
      "..kggggggggggk..",
      "..kgwkgggwkggk..",
      "..kgwkgggwkggk..",
      ".kggggggggggggk.",
      ".kgggkkkkkkgggk.",
      ".kggggggggggggk.",
      ".kGgggggggggggk.",
      "..kGGGGGGGGGGk..",
      "...kkkkkkkkkk...",
      "................",
    ],
  },
  {
    name: "월세 도깨비",
    id: "rent_oni",
    taunt: "매달 25일이다! 네 금화는 전부 내 거라고! 으하하!",
    win: "도깨비가 월세를 꼬박꼬박 받고(?) 얌전히 돌아갔어요.",
    sprite: [
      "...yy......yy...",
      "..kyyk....kyyk..",
      "..kkrkkkkkkrkk..",
      ".krrrrrrrrrrrrk.",
      ".krrwwrrrrwwrrk.",
      ".krrwkrrrrwkrrk.",
      ".krrrrrrrrrrrrk.",
      ".krrrrkrrkrrrrk.",
      ".krrrrrrrrrrrrk.",
      ".krrkkkkkkkkrrk.",
      ".krrkwkwkwkkrrk.",
      ".kRrrkkkkkkrrRk.",
      "..kRRrrrrrrRRk..",
      "...kkRRRRRRkk...",
      "....kkkkkkkk....",
      "................",
    ],
  },
  {
    id: "subscription_ghost",
    name: "구독 유령",
    taunt: "후후… 해지는 못 해. 아무도 모르게 매달 조금씩 빼 갈 테니까…",
    win: "유령이 스르륵 사라졌어요. 안 보던 OTT도 같이 해지됐어요.",
    sprite: [
      "................",
      "....kkkkkkkk....",
      "...kcccccccck...",
      "..kcccccccccck..",
      "..kcckkcckkcck..",
      "..kcckkcckkcck..",
      "..kcccccccccck..",
      "..kccckkkkccck..",
      "..kccckkkkccck..",
      "..kcccccccccck..",
      "..kcccccccccck..",
      "..kcckcccckcck..",
      "..kckkcccckkck..",
      "..kkk.kcck.kkk..",
      "......kkkk......",
      "................",
    ],
  },
  {
    id: "delivery_bat",
    name: "배달 박쥐",
    taunt: "끼익! 밤 11시야… 치킨 앱 열어 봐… 4,000원 배달비는 덤이지!",
    win: "박쥐가 끼익 하고 도망쳤어요. 오늘 밤은 야식 없이 잘 수 있어요.",
    sprite: [
      "................",
      "................",
      ".kk..........kk.",
      ".kpk........kpk.",
      ".kppk..kk..kppk.",
      ".kpppkkppkkpppk.",
      ".kpppkppppkpppk.",
      ".kppkpwkkwpkppk.",
      ".kpk.kppppk.kpk.",
      ".kk..kppppk..kk.",
      ".....kpwwpk.....",
      "......kppk......",
      ".......kk.......",
      "................",
      "................",
      "................",
    ],
  },
];

/** 마왕 '탕진' — 1억 달성 엔딩에서만 나와요 */
export const BOSS: Monster = {
  id: "boss_tangjin",
  name: "마왕 탕진",
  taunt: "크크크… 월급은 전부 내 것! 1억이라니, 네가 감히!",
  win: "마왕 탕진이 쓰러졌어요! 왕국의 금화가 돌아왔어요.",
  sprite: [
    "..kk........kk..",
    "..kPk......kPk..",
    "..kPPkkkkkkPPk..",
    "...kPPPPPPPPk...",
    "..kPPPPPPPPPPk..",
    "..kPrrPPPPrrPk..",
    "..kPrwPPPPwrPk..",
    "..kPPPPPPPPPPk..",
    "..kPPkwkwkwPPk..",
    "..kPPPkkkkPPPk..",
    ".kddkPPPPPPkddk.",
    ".kdddkyyyykdddk.",
    ".kddddkkkkddddk.",
    "..kdddd..ddddk..",
    "..kkkkk..kkkkk..",
    "................",
  ],
};

/** 'YYYY-MM' 달에 나타날 몬스터. 같은 달에는 항상 같은 몬스터가 나와요. */
export function monsterForMonth(month: string): Monster {
  const [y, m] = month.split("-").map(Number);
  const idx = (((y * 12 + m) % MONSTERS.length) + MONSTERS.length) % MONSTERS.length;
  return MONSTERS[idx];
}

export interface Battle {
  hpPercent: number; // 남은 체력(0~100)
  hpLeft: number; // 남은 체력(만원) = 목표까지 남은 금액
  defeated: boolean; // 물리쳤는지
}

/** 이번 달에 모은 금액(saved)과 목표 월 저축액(target)으로 전투 상황을 계산합니다. */
export function battleStatus(saved: number, target: number): Battle {
  if (target <= 0) return { hpPercent: 100, hpLeft: 0, defeated: false };
  const defeated = saved >= target;
  return {
    hpPercent: defeated ? 0 : Math.min(100, Math.max(0, Math.round((1 - saved / target) * 100))),
    hpLeft: Math.max(0, target - saved),
    defeated,
  };
}
