"use client";
// 브라우저 localStorage에 저장/읽기를 도와주는 훅 (서버 DB 없음)

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const cache = new Map<string, { raw: string | null; value: unknown }>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** localStorage 값을 읽되, 같은 내용이면 같은 객체를 돌려줘서 불필요한 재렌더를 막아요. */
function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = fallback;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

/** localStorage와 연결된 상태. [값, 저장함수] 를 돌려줍니다. */
export function useStored<T>(key: string, fallback: T): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, fallback),
    () => fallback
  );
  const set = useCallback(
    (v: T) => {
      localStorage.setItem(key, JSON.stringify(v));
      listeners.forEach((l) => l());
    },
    [key]
  );
  return [value, set];
}

/** 브라우저에서 화면이 준비됐는지 알려줍니다. (서버 렌더링 중에는 false) */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export const SETTINGS_KEY = "oneeok.settings";
export const RECORDS_KEY = "oneeok.records";
/** 설문 도중 저장(이어하기)용 키 */
export const DRAFT_KEY = "oneeok.draft";
/** 뽑기/장비 상태 저장 키 */
export const GACHA_KEY = "oneeok.gacha";
/** 1억 달성 엔딩을 이미 봤는지 */
export const ENDING_KEY = "oneeok.ending";
