// 무기 뽑기 규칙과 아이템 목록 (화면 코드와 분리)

import type { SavingRecord, Settings } from "./types";
import { WEAPONS, type Item, type Rarity } from "./weapons";

export type { Item, Rarity };

/** 등급 순서 (낮은 등급부터) */
export const RARITY_ORDER: Rarity[] = ["common", "uncommon", "rare", "epic", "legend"];

export const RARITY_LABEL: Record<Rarity, string> = {
  common: "일반",
  uncommon: "고급",
  rare: "희귀",
  epic: "영웅",
  legend: "전설",
};
export const RARITY_STAR: Record<Rarity, string> = {
  common: "★",
  uncommon: "★★",
  rare: "★★★",
  epic: "★★★★",
  legend: "★★★★★",
};
export const RARITY_COLOR: Record<Rarity, string> = {
  common: "#9aa1b0",
  uncommon: "#3fbf5a",
  rare: "#2f8bff",
  epic: "#b05cff",
  legend: "#ffcc33",
};
/** 등급별 뽑힐 확률(%) — 합이 100 */
export const RARITY_RATE: Record<Rarity, number> = { common: 35, uncommon: 30, rare: 20, epic: 10, legend: 5 };

/** 등급 번호(0~4). CSS 클래스 이름(rc-0 ~ rc-4)에 써요. */
export const rarityIndex = (r: Rarity): number => RARITY_ORDER.indexOf(r);

export const ITEMS: Item[] = WEAPONS;

export const itemById = (id: string | null | undefined): Item | undefined => ITEMS.find((i) => i.id === id);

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

/**
 * 확률표에 따라 아이템 하나를 뽑습니다. (rng는 0~1 난수, 테스트하려고 바꿀 수 있어요)
 * 난수 하나로 등급(일반부터 차례로 확률을 쌓아서)을 정하고, 난수 하나로 그 등급 안의 무기를 골라요.
 */
export function rollItem(rng: () => number = Math.random): Item {
  let r = rng() * 100;
  let rarity: Rarity = "common";
  for (const key of RARITY_ORDER) {
    rarity = key;
    if (r < RARITY_RATE[key]) break;
    r -= RARITY_RATE[key];
  }
  const pool = ITEMS.filter((i) => i.rarity === rarity);
  return pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
}

/** 예전 버전(9종)에서 저장된 무기 id → 새 무기 id */
export const LEGACY_ITEM_ID: Record<string, string> = {
  wood_sword: "ledger_pencil",
  iron_dagger: "receipt_skewer",
  hunter_bow: "coin_slingshot",
  steel_axe: "tumbler_mace",
  oak_staff: "cart_clearer",
  knight_spear: "night_snack_trident",
  flame_sword: "compound_twin_blades",
  golden_sword: "save_first_holy_sword",
  star_staff: "autopay_eternal_staff",
};

/**
 * 예전 id가 들어 있는 저장 데이터를 새 id로 바꿔 줍니다. (같은 무기로 합쳐지면 개수를 더해요)
 * 바꿀 게 없으면 받은 객체를 그대로 돌려줘요.
 */
export function migrateGacha(state: GachaState): GachaState {
  const legacy = (id: string) => id in LEGACY_ITEM_ID;
  const hasLegacy = Object.keys(state.owned).some(legacy) || (state.equipped !== null && legacy(state.equipped));
  if (!hasLegacy) return state;
  const owned: Record<string, number> = {};
  for (const [id, n] of Object.entries(state.owned)) {
    const next = LEGACY_ITEM_ID[id] ?? id;
    owned[next] = (owned[next] ?? 0) + n;
  }
  const equipped = state.equipped === null ? null : (LEGACY_ITEM_ID[state.equipped] ?? state.equipped);
  return { ...state, owned, equipped };
}
