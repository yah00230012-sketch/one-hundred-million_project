"use client";
// 홈 화면: 설문 전에는 오프닝 → 퀘스트, 설문 후에는 결과/진척도로 가는 메뉴
import { useState } from "react";
import Link from "next/link";
import OpeningStory from "@/components/OpeningStory";
import PixelHero from "@/components/PixelHero";
import QuestForm from "@/components/QuestForm";
import { heroClass } from "@/lib/hero";
import { useHydrated, useStored, DRAFT_KEY, SETTINGS_KEY } from "@/lib/storage";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/types";

type Phase = "hub" | "opening" | "quest";
type Draft = { s: Settings; step: number };

function Hub({ saved, onEdit, onRestart }: { saved: Settings; onEdit: () => void; onRestart: () => void }) {
  const hero = heroClass(saved);
  return (
    <div className="space-y-4">
      <div className="pixel-box flex items-center gap-3 p-4">
        <PixelHero size={4} />
        <div>
          <p className="text-sm text-ink/60">어서 와요, {saved.name || "용사"}!</p>
          <p className="text-lg font-bold">{hero.title}</p>
        </div>
      </div>

      <Link href="/result" className="pixel-btn block bg-yellow-300 p-4">
        <span className="block text-lg font-bold">📜 계산 결과 ▶</span>
        <span className="text-sm">원정 계획서와 예상 도착일을 봐요</span>
      </Link>
      <Link href="/progress" className="pixel-btn block bg-white p-4">
        <span className="block text-lg font-bold">🗡️ 진척도 ▶</span>
        <span className="text-sm">이번 달 모은 금화를 기록하고 확인해요</span>
      </Link>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button onClick={onEdit} className="pixel-btn bg-white py-3 text-sm">
          답변 고치기
        </button>
        <button onClick={onRestart} className="pixel-btn bg-white py-3 text-sm">
          오프닝 다시 보기
        </button>
      </div>
    </div>
  );
}

function Start({ saved, setSaved }: { saved: Settings | null; setSaved: (s: Settings) => void }) {
  const [draft, setDraft] = useStored<Draft | null>(DRAFT_KEY, null);
  // 끝낸 설문이 있으면 메뉴, 도중에 멈춘 설문이 있으면 이어서, 아니면 오프닝부터
  const [phase, setPhase] = useState<Phase>(saved ? "hub" : draft ? "quest" : "opening");
  // 예전 버전 저장값에 없는 항목은 기본값으로 채워요
  const initial = { ...DEFAULT_SETTINGS, ...(saved ?? draft?.s) };

  if (phase === "hub" && saved) {
    return <Hub saved={saved} onEdit={() => setPhase("quest")} onRestart={() => setPhase("opening")} />;
  }
  if (phase === "opening") return <OpeningStory onDone={() => setPhase("quest")} />;
  return (
    <QuestForm
      initial={initial}
      initialStep={saved ? 0 : (draft?.step ?? 0)}
      // 처음 하는 설문만 도중 저장해요. (이미 끝낸 설문을 고칠 때는 완료 전까지 저장값을 건드리지 않아요)
      onDraft={saved ? undefined : (s, step) => setDraft({ s, step })}
      onSave={(s) => {
        setSaved(s);
        setDraft(null);
        setPhase("hub");
      }}
    />
  );
}

export default function Home() {
  const hydrated = useHydrated();
  const [saved, setSaved] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated) return null;
  return <Start saved={saved} setSaved={setSaved} />;
}
