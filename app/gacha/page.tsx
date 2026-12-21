"use client";
// 뽑기 탭: 저축 목표를 넘겨서 받은 뽑기권으로 무기를 뽑아요
import { useState } from "react";
import NeedSettings from "@/components/NeedSettings";
import { WeaponIcon } from "@/components/PixelHero";
import { RARITY_COLOR, RARITY_LABEL, RARITY_RATE, rollItem, type Item, type Rarity } from "@/lib/gacha";
import { formatMan } from "@/lib/format";
import { useHydrated } from "@/lib/storage";
import { useGacha } from "@/lib/useGacha";

export default function GachaPage() {
  const hydrated = useHydrated();
  const { settings, state, setState, earned, tickets } = useGacha();
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<{ item: Item; isNew: boolean } | null>(null);

  if (!hydrated) return null;
  if (!settings) return <NeedSettings />;

  const roll = () => {
    if (tickets <= 0 || rolling) return;
    const item = rollItem();
    const isNew = !state.owned[item.id];
    // 뽑기권 사용과 아이템 지급은 바로 저장하고, 결과 공개만 잠깐 뒤에 해요
    setState({
      ...state,
      used: state.used + 1,
      owned: { ...state.owned, [item.id]: (state.owned[item.id] ?? 0) + 1 },
      equipped: state.equipped ?? item.id, // 첫 무기는 자동 장착
    });
    setResult(null);
    setRolling(true);
    setTimeout(() => {
      setRolling(false);
      setResult({ item, isNew });
    }, 900);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">무기 뽑기</h1>

      <div className="pixel-box p-4">
        <p className="text-sm text-ink/60">보유 뽑기권</p>
        <p className="text-3xl font-bold">🎟 {tickets}장</p>
        <p className="mt-2 text-xs leading-relaxed text-ink/70">
          한 달 저축액이 목표 월 저축액({formatMan(settings.monthlySaving)})을 넘기면 뽑기권 1장!
          지금까지 {earned}장 받았고 {state.used}장 썼어요.
        </p>
      </div>

      <div className="pixel-box flex min-h-52 flex-col items-center justify-center gap-3 p-4 text-center">
        {rolling ? (
          <>
            <div className="animate-bounce text-5xl">🎁</div>
            <p className="animate-pulse text-sm">두근두근...</p>
          </>
        ) : result ? (
          <>
            <WeaponIcon itemId={result.item.id} size={9} />
            <p className="text-lg font-bold" style={{ color: RARITY_COLOR[result.item.rarity] }}>
              [{RARITY_LABEL[result.item.rarity]}] {result.item.name}
            </p>
            <p className="text-xs text-ink/60">{result.isNew ? "✨ 처음 얻었어요!" : "이미 있는 무기예요 (보유 +1)"}</p>
          </>
        ) : (
          <p className="text-sm text-ink/60">
            {tickets > 0 ? "아래 버튼을 눌러 무기를 뽑아 보세요!" : "뽑기권이 없어요. 이번 달 저축 목표를 넘겨 보세요!"}
          </p>
        )}
      </div>

      <button
        onClick={roll}
        disabled={tickets <= 0 || rolling}
        className="pixel-btn w-full bg-yellow-300 py-4 text-lg font-bold disabled:bg-gray-300 disabled:text-gray-500"
      >
        🎟 무기 뽑기 ({tickets}장)
      </button>

      <div className="text-xs text-ink/60">
        <p className="mb-1 font-bold">확률</p>
        <p>
          {(Object.keys(RARITY_RATE) as Rarity[]).map((r) => `${RARITY_LABEL[r]} ${RARITY_RATE[r]}%`).join(" · ")}
        </p>
      </div>
    </div>
  );
}
