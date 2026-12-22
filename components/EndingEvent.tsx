"use client";
// 1억 달성 엔딩: 마왕 '탕진'과의 마지막 싸움 → 증서. 화면을 탭하면 다음 장면으로 넘어가요.
import { useState } from "react";
import EquippedHero from "./EquippedHero";
import MonsterSprite from "./MonsterSprite";
import { heroClass } from "@/lib/hero";
import { formatMan, formatMonths } from "@/lib/format";
import { BOSS } from "@/lib/monsters";
import type { GoalInfo } from "@/lib/ending";
import type { Settings } from "@/lib/types";

interface Props {
  settings: Settings;
  info: GoalInfo;
  onClose: () => void;
}

type Scene = "gate" | "appear" | "hit" | "dead";

const FIREWORKS = [
  { x: "18%", y: "18%", c: "#ffcc33", d: "0s" },
  { x: "78%", y: "14%", c: "#ff6b6b", d: "0.5s" },
  { x: "50%", y: "30%", c: "#7fe6ff", d: "1s" },
  { x: "26%", y: "46%", c: "#b05cff", d: "0.3s" },
  { x: "74%", y: "44%", c: "#5fd16b", d: "0.8s" },
];

export default function EndingEvent({ settings, info, onClose }: Props) {
  const [step, setStep] = useState(0);
  const who = settings.name || "용사";
  const hero = heroClass(settings);

  const scenes: { scene: Scene; text: string }[] = [
    { scene: "gate", text: `금화가 드디어 ${formatMan(settings.goal)}! 마왕성의 문이 천천히 열립니다…` },
    { scene: "appear", text: `마왕 '탕진'이 나타났다! "${BOSS.taunt}"` },
    { scene: "hit", text: `${who}의 저축 일격! 매달 모아 온 금화가 빛나며 탕진을 강타합니다!` },
    { scene: "dead", text: `${BOSS.win} 푼돈 왕국에 다시 월급이 돌아왔어요.` },
  ];
  const isCertificate = step >= scenes.length;
  const cur = scenes[Math.min(step, scenes.length - 1)];

  return (
    <div className="end-bg fixed inset-y-0 left-1/2 z-[60] flex w-full max-w-[430px] -translate-x-1/2 flex-col overflow-y-auto" role="dialog" aria-label="1억 달성 엔딩">
      {cur.scene === "dead" && FIREWORKS.map((f, i) => <i key={i} className="fw" style={{ left: f.x, top: f.y, color: f.c, animationDelay: f.d }} />)}

      {!isCertificate ? (
        <button type="button" onClick={() => setStep(step + 1)} className="flex flex-1 flex-col text-left" aria-label="탭하면 다음 장면">
          <div className="relative flex flex-1 items-center justify-center gap-4 px-4 pt-10">
            <div className="shrink-0">
              <EquippedHero size={4} />
            </div>
            {cur.scene !== "gate" && (
              <div className={cur.scene === "hit" ? "end-hit" : cur.scene === "dead" ? "end-dead" : "mon-bob"}>
                <MonsterSprite monster={BOSS} size={9} />
              </div>
            )}
            {cur.scene === "gate" && <p className="end-title px-2 text-center text-2xl font-bold text-yellow-300">마왕성 도착!</p>}
          </div>
          <div className="pixel-box m-4 min-h-32 p-4">
            <p className="text-base leading-relaxed">{cur.text}</p>
            <p className="mt-3 text-right text-sm font-bold motion-safe:animate-pulse">
              {step + 1} / {scenes.length + 1} 탭해서 계속 ▼
            </p>
          </div>
        </button>
      ) : (
        <div className="flex flex-1 flex-col justify-center p-4">
          {FIREWORKS.slice(0, 3).map((f, i) => (
            <i key={i} className="fw" style={{ left: f.x, top: `calc(${f.y} / 2)`, color: f.c, animationDelay: f.d }} />
          ))}
          <div className="pixel-box relative bg-[#fff8e6] p-5 text-center">
            <p className="text-xs font-bold text-ink/60">푼돈 왕국 국왕 인증</p>
            <p className="mt-1 text-2xl font-bold">★ 원정 완료 증서 ★</p>
            <div className="my-3 flex justify-center">
              <EquippedHero size={6} />
            </div>
            <p className="text-lg font-bold">{who}</p>
            <p className="text-sm text-ink/70">{hero.title}</p>
            <p className="mt-3 text-sm leading-relaxed">
              위 용사는 마왕 {"'탕진'"}을 물리치고
              <br />
              <b className="text-lg">{formatMan(settings.goal)}</b>을(를) 모았음을 증명합니다.
            </p>
            <dl className="mt-3 space-y-1 border-t-4 border-ink/10 pt-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-ink/60">모은 금액</dt>
                <dd>{formatMan(info.total)}</dd>
              </div>
              {info.months !== null && (
                <div className="flex justify-between">
                  <dt className="text-ink/60">걸린 기간</dt>
                  <dd>첫 기록부터 {formatMonths(info.months)}</dd>
                </div>
              )}
              {info.reachedMonth && (
                <div className="flex justify-between">
                  <dt className="text-ink/60">달성한 달</dt>
                  <dd>{info.reachedMonth.replace("-", "년 ")}월</dd>
                </div>
              )}
            </dl>
          </div>
          <button type="button" onClick={onClose} className="pixel-btn mt-4 bg-yellow-300 py-4 text-lg font-bold">
            홈으로 돌아가기 ▶
          </button>
        </div>
      )}

      <button type="button" onClick={onClose} className="absolute right-3 top-3 z-10 text-xs text-white underline">
        건너뛰기
      </button>
    </div>
  );
}
