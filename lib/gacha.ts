// 무기 뽑기 규칙과 아이템 목록 (화면 코드와 분리)

import type { SavingRecord, Settings } from "./types";

export type Rarity = "common" | "rare" | "epic" | "legend";
export type WeaponType = "sword" | "dagger" | "axe" | "staff" | "bow" | "spear";

export interface Item {
  id: string;
  name: string;
  rarity: Rarity;
  type: WeaponType;
  color: string; // 무기 주요 색
}

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "일반",
  rare: "희귀",
  epic: "영웅",
  legend: "전설",
};
export const RARITY_COLOR: Record<Rarity, string> = {
  common: "#9aa5b1",
  rare: "#3fa34d",
  epic: "#8e4dd0",
  legend: "#f2b705",
};
/** 등급별 뽑힐 확률(%) — 합이 100 */
export const RARITY_RATE: Record<Rarity, number> = { common: 60, rare: 28, epic: 10, legend: 2 };

export const ITEMS: Item[] = [
  { id: "wood_sword", name: "나무 검", rarity: "common", type: "sword", color: "#b98b52" },
  { id: "iron_dagger", name: "쇠 단검", rarity: "common", type: "dagger", color: "#9aa5b1" },
  { id: "hunter_bow", name: "사냥꾼의 활", rarity: "common", type: "bow", color: "#a0703a" },
  { id: "steel_axe", name: "강철 도끼", rarity: "rare", type: "axe", color: "#cfd8e3" },
  { id: "oak_staff", name: "참나무 지팡이", rarity: "rare", type: "staff", color: "#3fa34d" },
  { id: "knight_spear", name: "기사의 창", rarity: "epic", type: "spear", color: "#4a90e2" },
  { id: "flame_sword", name: "불꽃 검", rarity: "epic", type: "sword", color: "#e8553a" },
  { id: "golden_sword", name: "황금 용사검", rarity: "legend", type: "sword", color: "#ffd23f" },
  { id: "star_staff", name: "별빛 지팡이", rarity: "legend", type: "staff", color: "#b36bff" },
];

export const itemById = (id: string | null | undefined): Item | undefined => ITEMS.find((i) => i.id === id);

/** 3칸 x 9칸 도트 무기 모양. a=무기 색, g=손잡이, c=손잡이 보호대(금색), s=활시위 */
export const WEAPON_SPRITES: Record<WeaponType, string[]> = {
  sword: [".a.", ".a.", ".a.", ".a.", ".a.", "ccc", ".g.", ".g.", "..."],
  dagger: ["...", "...", "...", ".a.", ".a.", "ccc", ".g.", ".g.", "..."],
  axe: ["aa.", "aa.", "aa.", ".g.", ".g.", ".g.", ".g.", ".g.", ".g."],
  staff: [".a.", "aaa", ".a.", ".g.", ".g.", ".g.", ".g.", ".g.", ".g."],
  bow: [".a.", "a.s", "a.s", "a.s", "a.s", "a.s", ".a.", "...", "..."],
  spear: [".a.", "aaa", ".a.", ".g.", ".g.", ".g.", ".g.", ".g.", ".g."],
};

/** 저장되는 뽑기 상태 */
export interface GachaState {
  used: number; // 지금까지 쓴 뽑기권 수
  owned: Record<string, number>; // 아이템 id → 보유 개수
  equipped: string | null; // 장착 중인 무기 id
}
export const EMPTY_GACHA: GachaState = { used: 0, owned: {}, equipped: null };

/**
 * 뽑기권 규칙: 한 달 저축액이 '목표 월 저축액' 이상이면 그 달에 뽑기권 1장!
 * (같은 달 기록은 합쳐지므로 한 달에 최대 1장이에요.)
 */
export function earnedTickets(s: Pick<Settings, "monthlySaving">, records: SavingRecord[]): number {
  return records.filter((r) => r.amount > 0 && r.amount >= s.monthlySaving).length;
}

/** 쓸 수 있는 뽑기권 = 번 장수 - 쓴 장수 (기록을 지워 모자라져도 0 아래로 내려가지 않아요) */
export function availableTickets(earned: number, used: number): number {
  return Math.max(0, earned - used);
}

/** 확률표에 따라 아이템 하나를 뽑습니다. (rng는 0~1 난수, 테스트하려고 바꿀 수 있어요) */
export function rollItem(rng: () => number = Math.random): Item {
  let r = rng() * 100;
  let rarity: Rarity = "common";
  for (const key of ["common", "rare", "epic", "legend"] as Rarity[]) {
    if (r < RARITY_RATE[key]) {
      rarity = key;
      break;
    }
    r -= RARITY_RATE[key];
  }
  const pool = ITEMS.filter((i) => i.rarity === rarity);
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
}
