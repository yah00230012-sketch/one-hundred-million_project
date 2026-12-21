"use client";
// 뽑기 탭: 저축 목표를 채워서 받은 뽑기권으로 무기를 뽑아요
import { useState } from "react";
import NeedSettings from "@/components/NeedSettings";
import PixelIcon from "@/components/PixelIcon";
import RarityCard from "@/components/RarityCard";
import { RARITY_COLOR, RARITY_LABEL, RARITY_ORDER, RARITY_RATE, rollItem, type Item } from "@/lib/gacha";
import { formatMan } from "@/lib/format";
import { useHydrated } from "@/lib/storage";
import { useGacha } from "@/lib/useGacha";

export default function GachaPage() {
  const hydrated = useHydrated();
  const { settings, state, setState, earned, tickets } = useGacha();
  // 뽑기 연출 단계: shake(상자가 흔들림) → open(상자가 열림) → 결과 카드
  const [phase, setPhase] = useState<"shake" | "open" | null>(null);
  const rolling = phase !== null;
  const [result, setResult] = useState<{ item: Item; isNew: boolean; n: number } | null>(null);

  if (!hydrated) return null;
  if (!settings) return <NeedSettings />;

  const roll = () => {
    if (tickets <= 0 || rolling) return;
    const item = rollItem();
    const isNew = !state.owned[item.id];
    const n = (state.owned[item.id] ?? 0) + 1;
    // 뽑기권 사용과 아이템 지급은 바로 저장하고, 결과 공개만 잠깐 뒤에 해요
    setState({
      ...state,
      used: state.used + 1,
      owned: { ...state.owned, [item.id]: n },
      equipped: state.equipped ?? item.id, // 첫 무기는 자동 장착
    });
    setResult(null);
    setPhase("shake");
    setTimeout(() => setPhase("open"), 700);
    setTimeout(() => {
      setPhase(null);
      setResult({ item, isNew, n });
    }, 1100);
  };

  const legend = result?.item.rarity === "legend";

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold">무기 뽑기</h1>

      <div className="pixel-box p-4">
        <p className="text-sm text-ink/60">보유 뽑기권</p>
        <p className="flex items-center gap-2 text-3xl font-bold">
          <PixelIcon name="ticket" size={4} /> {tickets}장
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ink/70">
          한 달 저축액이 목표 월 저축액({formatMan(settings.monthlySaving)}) 이상이면 뽑기권 1장!
          지금까지 {earned}장 받았고 {state.used}장 썼어요.
        </p>
      </div>

      <div className="relative">
        {rolling ? (
          <div className="pixel-box flex min-h-60 flex-col items-center justify-center gap-3 p-4 text-center">
            <div className={phase === "shake" ? "px-shake" : ""}>
              <PixelIcon name={phase === "open" ? "chestOpen" : "chest"} size={8} />
            </div>
            <p className="px-blink text-sm">{phase === "open" ? "짠!" : "두근두근..."}</p>
          </div>
        ) : result ? (
          <div className="relative">
            {legend && <div className="rc-flash" />}
            <p className="mb-2 text-center text-sm font-bold" style={{ color: legend ? "#a8650a" : undefined }}>
              {legend ? "★ 전설 등장! ★" : result.isNew ? "★ 새로운 무기!" : `이미 있는 무기예요 (보유 ${result.n}개)`}
            </p>
            <RarityCard item={result.item} big reveal />
          </div>
        ) : (
          <div className="pixel-box flex min-h-60 flex-col items-center justify-center gap-3 p-4 text-center">
            <PixelIcon name="chest" size={6} />
            <p className="text-sm text-ink/60">
              {tickets > 0 ? "아래 버튼을 눌러 무기를 뽑아 보세요!" : "뽑기권이 없어요. 이번 달 저축 목표를 채워 보세요!"}
            </p>
          </div>
        )}
      </div>

      <button
        onClick={roll}
        disabled={tickets <= 0 || rolling}
        className="pixel-btn w-full bg-yellow-300 py-4 text-lg font-bold disabled:bg-gray-300 disabled:text-gray-500"
      >
        <span className="inline-flex items-center justify-center gap-2">
          <PixelIcon name="ticket" size={3} /> 무기 뽑기 ({tickets}장)
        </span>
      </button>

      <div className="text-xs">
        <p className="mb-1 font-bold text-ink/60">확률</p>
        <div className="flex h-5 border-4 border-ink bg-ink">
          {RARITY_ORDER.map((r) => (
            <i key={r} style={{ width: `${RARITY_RATE[r]}%`, background: RARITY_COLOR[r] }} />
          ))}
        </div>
        <p className="mt-1 flex flex-wrap gap-x-3 text-ink/70">
          {RARITY_ORDER.map((r) => (
            <span key={r}>
              <b style={{ color: RARITY_COLOR[r] }}>■</b> {RARITY_LABEL[r]} {RARITY_RATE[r]}%
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
