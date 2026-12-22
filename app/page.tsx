"use client";
// 설문 전: 오프닝 → 퀘스트 설문만 보여요. 설문 후: 홈 화면(탭으로 결과/진척도 이동)
import { useState } from "react";
import OpeningStory from "@/components/OpeningStory";
import EquippedHero from "@/components/EquippedHero";
import EndingEvent from "@/components/EndingEvent";
import MonsterCard from "@/components/MonsterCard";
import PixelIcon from "@/components/PixelIcon";
import Link from "next/link";
import QuestForm from "@/components/QuestForm";
import { goalInfo } from "@/lib/ending";
import { heroClass } from "@/lib/hero";
import { monsterForMonth } from "@/lib/monsters";
import { itemById, RARITY_COLOR, RARITY_LABEL } from "@/lib/gacha";
import { currentMonthKey, formatMan } from "@/lib/format";
import { useHydrated, useStored, DRAFT_KEY, ENDING_KEY, RECORDS_KEY, SETTINGS_KEY } from "@/lib/storage";
import { earnedTickets } from "@/lib/gacha";
import { useGacha } from "@/lib/useGacha";
import { DEFAULT_SETTINGS, SCENARIO_LABEL, type SavingRecord, type Settings } from "@/lib/types";

type Draft = { s: Settings; step: number };

/** 설문을 끝낸 사람이 보는 홈 화면 */
function Home({ saved }: { saved: Settings }) {
  const hero = heroClass(saved);
  const { tickets, state } = useGacha();
  const weapon = itemById(state.equipped);
  const [records] = useStored<SavingRecord[]>(RECORDS_KEY, []);
  // 이번 달에 지금까지 모은 금액 (홈은 화면이 준비된 뒤에만 그려져서 오늘 날짜를 써도 돼요)
  const thisMonth = records.filter((r) => r.month === currentMonthKey()).reduce((sum, r) => sum + r.amount, 0);
  const monster = monsterForMonth(currentMonthKey());
  const defeatedTotal = earnedTickets(saved, records); // 목표를 채운 달 = 물리친 몬스터
  // 1억 도달: 처음 도달했을 때 엔딩이 자동으로 나오고, 이후에는 버튼으로 다시 볼 수 있어요
  const info = goalInfo(saved, records);
  const [ending, setEnding] = useStored<{ seen: boolean } | null>(ENDING_KEY, null);
  const [replay, setReplay] = useState(false);
  const showEnding = info.reached && (!ending?.seen || replay);
  const closeEnding = () => {
    setEnding({ seen: true });
    setReplay(false);
  };
  const rows: [string, string][] = [
    ["목표", formatMan(saved.goal)],
    ["매달 저축", formatMan(saved.monthlySaving)],
    ["목표 기한", `${saved.years}년`],
    ["시나리오", `${SCENARIO_LABEL[saved.scenario]} (연 ${saved.rates[saved.scenario]}%)`],
  ];
  return (
    <div className="space-y-4">
      <div className="pixel-box p-4">
        <div className="flex items-center gap-3">
          <EquippedHero size={4} />
          <div>
            <p className="text-sm text-ink/60">어서 와요, {saved.name || "용사"}!</p>
            <p className="text-lg font-bold">{hero.title}</p>
            <p className="mt-1 text-xs text-ink/70">{hero.desc}</p>
          </div>
        </div>
        <div className="mt-3 border-t-4 border-ink/10 pt-3 text-sm">
          {weapon ? (
            <>
              <p className="font-bold" style={{ color: RARITY_COLOR[weapon.rarity] }}>
                [{RARITY_LABEL[weapon.rarity]}] {weapon.name} <span className="text-xs font-normal text-ink/60">· {weapon.stat}</span>
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink/80">{weapon.desc}</p>
            </>
          ) : (
            <p className="text-xs text-ink/70">장착한 무기가 없어요. 뽑기 탭에서 얻어 보세요!</p>
          )}
        </div>
      </div>

      {showEnding && <EndingEvent settings={saved} info={info} onClose={closeEnding} />}

      {info.reached ? (
        <div className="pixel-box bg-yellow-100 p-4 text-center">
          <p className="text-lg font-bold">★ 마왕 탕진을 물리쳤어요! ★</p>
          <p className="mt-1 text-xs text-ink/70">{formatMan(info.total)}을(를) 모아 원정을 완수했어요.</p>
          <button type="button" onClick={() => setReplay(true)} className="pixel-btn mt-3 bg-white px-4 py-2 text-sm font-bold">
            엔딩 다시 보기
          </button>
        </div>
      ) : (
        <MonsterCard monster={monster} saved={thisMonth} target={saved.monthlySaving} defeatedTotal={defeatedTotal} />
      )}

      <Link href="/progress" className="pixel-btn flex items-center justify-center gap-2 bg-yellow-300 py-4 text-lg font-bold">
        <PixelIcon name="coin" size={3} /> 저축하러 가기 ▶
      </Link>

      <div className="pixel-box p-4">
        <p className="mb-2 font-bold">나의 원정 요약</p>
        <dl className="space-y-1 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <dt className="text-ink/60">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="pixel-box bg-yellow-100 p-4 text-sm">
        <p className="flex items-center gap-2 font-bold">
          <PixelIcon name="ticket" size={3} /> 뽑기권 {tickets}장
        </p>
        <p className="mt-1 text-xs text-ink/70">
          한 달 저축액이 목표({formatMan(saved.monthlySaving)})이상이면 뽑기권을 받아요. 뽑기 탭에서 무기를 뽑고 장비 탭에서 장착하세요!
        </p>
      </div>
    </div>
  );
}

/** 설문 전 화면 */
function Quest({ setSaved }: { setSaved: (s: Settings) => void }) {
  const [draft, setDraft] = useStored<Draft | null>(DRAFT_KEY, null);
  // 도중에 멈춘 설문이 있으면 이어서, 없으면 오프닝부터
  const [opening, setOpening] = useState(!draft);

  if (opening) return <OpeningStory onDone={() => setOpening(false)} />;
  return (
    <QuestForm
      initial={{ ...DEFAULT_SETTINGS, ...draft?.s }}
      initialStep={draft?.step ?? 0}
      onDraft={(s, step) => setDraft({ s, step })}
      onSave={(s) => {
        setSaved(s);
        setDraft(null);
      }}
    />
  );
}

export default function Page() {
  const hydrated = useHydrated();
  const [saved, setSaved] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated) return null;
  return saved ? <Home saved={saved} /> : <Quest setSaved={setSaved} />;
}
