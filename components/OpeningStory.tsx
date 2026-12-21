"use client";
// 오프닝: 대사 상자를 탭하면 다음 장으로 넘어가요.
import { useState } from "react";
import PixelHero from "./PixelHero";
import { OPENING } from "@/lib/story";

export default function OpeningStory({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const last = i === OPENING.length - 1;
  const next = () => (last ? onDone() : setI(i + 1));

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={onDone} className="text-xs text-ink/60 underline">
          건너뛰기
        </button>
      </div>
      <button
        onClick={next}
        className="pixel-box flex min-h-64 w-full flex-col justify-between p-5 text-left"
        aria-label="탭하면 다음 장면"
      >
        <p className="text-lg leading-relaxed">{OPENING[i]}</p>
        <div className="mt-6 flex items-end justify-between">
          <span className="text-xs text-ink/50">
            {i + 1} / {OPENING.length}
          </span>
          <span className="animate-pulse text-sm font-bold">{last ? "여행 준비하기 ▶" : "탭해서 계속 ▼"}</span>
        </div>
      </button>
      <div className="flex justify-center">
        <PixelHero size={7} />
      </div>
    </div>
  );
}
