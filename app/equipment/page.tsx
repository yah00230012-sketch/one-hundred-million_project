"use client";
// 장비 탭: 내 용사의 모습과 무기 도감(20종). 얻은 무기를 눌러 장착/해제해요.
import { useState } from "react";
import EquippedHero from "@/components/EquippedHero";
import NeedSettings from "@/components/NeedSettings";
import RarityCard from "@/components/RarityCard";
import { ITEMS, itemById, RARITY_COLOR, RARITY_LABEL, RARITY_ORDER, type Rarity } from "@/lib/gacha";
import { useHydrated } from "@/lib/storage";
import { useGacha } from "@/lib/useGacha";

export default function EquipmentPage() {
  const hydrated = useHydrated();
  const { settings, state, setState } = useGacha();
  const [filter, setFilter] = useState<Rarity | "all">("all");
  if (!hydrated) return null;
  if (!settings) return <NeedSettings />;

  const equipped = itemById(state.equipped);
  const ownedCount = ITEMS.filter((i) => state.owned[i.id]).length;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">장비</h1>

      <div className="pixel-box flex flex-col items-center p-4">
        {/* 용사가 서 있는 땅. 용사를 누르면 무기를 휘둘러요 */}
        <div className="flex w-full justify-center border-b-8 border-grass bg-sky/40 pt-3">
          <EquippedHero size={9} attackable autoAttack />
        </div>
        {equipped && <p className="mt-1 text-xs text-ink/60">용사를 누르면 무기를 휘둘러요</p>}
        <p className="mt-2 text-sm">
          {equipped ? (
            <>
              장착 무기: <b style={{ color: RARITY_COLOR[equipped.rarity] }}>{equipped.name}</b>
            </>
          ) : (
            "아직 무기가 없어요. 저축하고 무기를 뽑아 보세요!"
          )}
        </p>
      </div>

      <div>
        <p className="mb-2 font-bold">
          무기 도감{" "}
          <span className="text-sm font-normal text-ink/60">
            {ownedCount} / {ITEMS.length}
          </span>
        </p>

        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="희귀도 필터">
          {(["all", ...RARITY_ORDER] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className="pixel-btn shrink-0 px-3 py-2 text-sm"
              style={{ background: filter === f ? (f === "all" ? "#fde047" : RARITY_COLOR[f]) : "#fff" }}
            >
              {f === "all" ? "전체" : RARITY_LABEL[f]}
            </button>
          ))}
        </div>

        <ul className="mt-2 grid grid-cols-2 gap-3">
          {ITEMS.map((item, i) => ({ item, no: i + 1 }))
            .filter(({ item }) => filter === "all" || item.rarity === filter)
            .map(({ item, no }) => {
              const n = state.owned[item.id] ?? 0;
              const on = state.equipped === item.id;
              return (
                <li key={item.id} className="flex">
                  <RarityCard
                    item={item}
                    no={no}
                    dim={n === 0}
                    onClick={n > 0 ? () => setState({ ...state, equipped: on ? null : item.id }) : undefined}
                  >
                    <div className="mx-2.5 mt-2 text-xs font-bold">
                      {n === 0 ? "미획득" : on ? "▶ 장착중 (눌러서 해제)" : `보유 ${n}개 · 눌러서 장착`}
                    </div>
                  </RarityCard>
                </li>
              );
            })}
        </ul>
      </div>
    </div>
  );
}
