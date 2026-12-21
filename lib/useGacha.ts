"use client";
// 뽑기권/보유 무기 상태를 한 번에 가져오는 훅 (홈, 장비, 뽑기 화면에서 같이 써요)

import { availableTickets, earnedTickets, EMPTY_GACHA, type GachaState } from "./gacha";
import { RECORDS_KEY, SETTINGS_KEY, GACHA_KEY, useStored } from "./storage";
import type { SavingRecord, Settings } from "./types";

export function useGacha() {
  const [settings] = useStored<Settings | null>(SETTINGS_KEY, null);
  const [records] = useStored<SavingRecord[]>(RECORDS_KEY, []);
  const [state, setState] = useStored<GachaState>(GACHA_KEY, EMPTY_GACHA);
  const earned = settings ? earnedTickets(settings, records) : 0;
  return {
    settings,
    state,
    setState,
    earned,
    tickets: availableTickets(earned, state.used),
  };
}
