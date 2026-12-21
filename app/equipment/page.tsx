"use client";
// 장비 탭: 내 용사의 모습과 보유 무기 도감. 눌러서 장착/해제해요.
import EquippedHero from "@/components/EquippedHero";
import NeedSettings from "@/components/NeedSettings";
import { WeaponIcon } from "@/components/PixelHero";
import { ITEMS, itemById, RARITY_COLOR, RARITY_LABEL } from "@/lib/gacha";
import { useHydrated } from "@/lib/storage";
import { useGacha } from "@/lib/useGacha";

export default function EquipmentPage() {
  const hydrated = useHydrated();
  const { settings, state, setState } = useGacha();
  if (!hydrated) return null;
  if (!settings) return <NeedSettings />;

  const equipped = itemById(state.equipped);
  const ownedCount = ITEMS.filter((i) => state.owned[i.id]).length;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">장비</h1>

      <div className="pixel-box flex flex-col items-center p-4">
        <EquippedHero size={9} />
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
          무기 도감 <span className="text-sm font-normal text-ink/60">{ownedCount} / {ITEMS.length}</span>
        </p>
        <ul className="grid grid-cols-3 gap-3">
          {ITEMS.map((item) => {
            const n = state.owned[item.id] ?? 0;
            const on = state.equipped === item.id;
            return (
              <li key={item.id}>
                <button
                  disabled={n === 0}
                  onClick={() => setState({ ...state, equipped: on ? null : item.id })}
                  className={`pixel-btn flex h-full w-full flex-col items-center gap-1 p-2 text-xs ${on ? "bg-yellow-300" : "bg-white"} disabled:cursor-not-allowed`}
                >
                  <WeaponIcon itemId={item.id} size={4} dim={n === 0} />
                  <span className="font-bold" style={{ color: n ? RARITY_COLOR[item.rarity] : "#9ca3af" }}>
                    {n ? item.name : "???"}
                  </span>
                  <span className="text-[10px] text-ink/60">
                    {n ? `${RARITY_LABEL[item.rarity]} · ${n}개` : "미획득"}
                  </span>
                  {on && <span className="text-[10px] font-bold">장착중</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
