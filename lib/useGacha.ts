"use client";
// 뽑기권/보유 무기 상태를 한 번에 가져오는 훅 (홈, 장비, 뽑기 화면에서 같이 써요)

import { useMemo } from "react";
import { availableTickets, earnedTickets, EMPTY_GACHA, migrateGacha, type GachaState } from "./gacha";
import { RECORDS_KEY, SETTINGS_KEY, GACHA_KEY, useStored } from "./storage";
import type { SavingRecord, Settings } from "./types";

export function useGacha() {
  const [settings] = useStored<Settings | null>(SETTINGS_KEY, null);
  const [records] = useStored<SavingRecord[]>(RECORDS_KEY, []);
  const [raw, setState] = useStored<GachaState>(GACHA_KEY, EMPTY_GACHA);
  // 예전 무기 id로 저장된 데이터는 새 id로 바꿔서 보여 줘요 (다음 저장 때 새 id로 저장돼요)
  const state = useMemo(() => migrateGacha(raw), [raw]);
  const earned = settings ? earnedTickets(settings, records) : 0;
  return {
    settings,
    state,
    setState,
    earned,
    tickets: availableTickets(earned, state.used),
  };
}
