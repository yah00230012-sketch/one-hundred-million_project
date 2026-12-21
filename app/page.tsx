"use client";
// 시작 화면: 오프닝 스토리 → 퀘스트식 설문 → 결과 화면
import { useState } from "react";
import { useRouter } from "next/navigation";
import OpeningStory from "@/components/OpeningStory";
import QuestForm from "@/components/QuestForm";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/types";

type Phase = "welcome" | "opening" | "quest";

function Start({ saved, onSave }: { saved: Settings | null; onSave: (s: Settings) => void }) {
  const router = useRouter();
  // 저장된 모험이 있으면 환영 화면, 없으면 바로 오프닝
  const [phase, setPhase] = useState<Phase>(saved ? "welcome" : "opening");
  // 예전 버전 저장값에 없는 항목은 기본값으로 채워요
  const initial = { ...DEFAULT_SETTINGS, ...saved };

  if (phase === "welcome") {
    return (
      <div className="space-y-4">
        <div className="pixel-box p-5">
          <p className="text-lg leading-relaxed">
            어서 와요, {saved?.name || "용사"}! 모험을 이어서 할까요?
          </p>
        </div>
        <button onClick={() => router.push("/result")} className="pixel-btn w-full bg-yellow-300 py-3 font-bold">
          원정 계획서 보기 ▶
        </button>
        <button onClick={() => setPhase("quest")} className="pixel-btn w-full bg-white py-3">
          답변 고치기
        </button>
        <button onClick={() => setPhase("opening")} className="pixel-btn w-full bg-white py-3">
          처음부터 다시 (오프닝 보기)
        </button>
      </div>
    );
  }
  if (phase === "opening") return <OpeningStory onDone={() => setPhase("quest")} />;
  return <QuestForm initial={initial} onSave={onSave} />;
}

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [saved, setSaved] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated) return null;
  return (
    <Start
      saved={saved}
      onSave={(s) => {
        setSaved(s);
        router.push("/result");
      }}
    />
  );
}
