"use client";
// 퀘스트식 설문: 한 화면에 한 질문씩 이야기처럼 물어봐요.
import { useState } from "react";
import MoneyInput from "./MoneyInput";
import PixelHero from "./PixelHero";
import { freeMoney, recommendScenario } from "@/lib/hero";
import { ENEMY_LABEL, HABIT_LABEL, JOB_LABEL, RISK_LABEL } from "@/lib/story";
import { GOAL_AMOUNT, type Settings } from "@/lib/types";

type Choice<T extends string> = { value: T; label: string };
const toChoices = <T extends string>(o: Record<T, string>) =>
  (Object.keys(o) as T[]).map((value) => ({ value, label: o[value] }));

function Choices<T extends string>({
  options,
  value,
  onPick,
}: {
  options: Choice<T>[];
  value: T;
  onPick: (v: T) => void;
}) {
  return (
    <div className="grid gap-3">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          onClick={() => onPick(o.value)}
          className={`pixel-btn px-4 py-3 text-left ${o.value === value ? "bg-yellow-300 font-bold" : "bg-white"}`}
        >
          {o.value === value ? "▶ " : ""}
          {o.label}
        </button>
      ))}
    </div>
  );
}

interface Props {
  initial: Settings;
  initialStep?: number;
  onSave: (s: Settings) => void;
  /** 답을 바꾸거나 단계를 옮길 때마다 불려요. 설문 도중 저장(이어하기)에 써요. */
  onDraft?: (s: Settings, step: number) => void;
}

export default function QuestForm({ initial, initialStep = 0, onSave, onDraft }: Props) {
  const [s, setS] = useState<Settings>(initial);
  const [step, setStepState] = useState(initialStep);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    const next = { ...s, [k]: v };
    setS(next);
    onDraft?.(next, step);
  };
  const setStep = (n: number) => {
    setStepState(n);
    onDraft?.(s, n);
  };
  const who = s.name.trim() || "용사";
  const free = freeMoney(s);

  // 질문 목록: 질문 글, 입력 화면, 다음으로 넘어갈 수 있는지
  const quests: { q: string; body: React.ReactNode; ok: boolean }[] = [
    {
      q: "용사여, 이름이 무엇이오?",
      ok: s.name.trim().length > 0,
      body: (
        <input
          className="w-full border-4 border-ink bg-white px-3 py-3 text-lg outline-none"
          placeholder="닉네임을 입력하세요"
          maxLength={10}
          value={s.name}
          onChange={(e) => set("name", e.target.value)}
        />
      ),
    },
    {
      q: `${who}(은)는 어느 시대의 용사인가? 나이와 직업을 알려 주시오.`,
      ok: s.currentAge >= 15 && s.currentAge <= 80,
      body: (
        <div className="space-y-3">
          <MoneyInput label="나이" unit="세" value={s.currentAge} onChange={(v) => set("currentAge", v)} />
          <Choices options={toChoices(JOB_LABEL)} value={s.job} onPick={(v) => set("job", v)} />
        </div>
      ),
    },
    {
      q: "매달 마을에서 받는 금화는 얼마인가?",
      ok: s.income > 0,
      body: <MoneyInput label="월 소득" value={s.income} onChange={(v) => set("income", v)} />,
    },
    {
      q: "마왕의 함정(월세, 통신비)에 매달 빼앗기는 금화는?",
      ok: s.fixedExpense >= 0 && s.fixedExpense <= s.income,
      body: (
        <MoneyInput
          label="월 고정 지출"
          value={s.fixedExpense}
          onChange={(v) => set("fixedExpense", v)}
          hint={s.fixedExpense > s.income ? "월 소득보다 커요. 다시 확인해 주세요." : undefined}
        />
      ),
    },
    {
      q: "지금 주머니에 모아 둔 금화는?",
      ok: true,
      body: <MoneyInput label="현재 자산" value={s.current} onChange={(v) => set("current", v)} />,
    },
    {
      q: "그대를 따라다니는 빚 몬스터가 있는가?",
      ok: !s.hasDebt || s.debtMonthly > 0,
      body: (
        <div className="space-y-3">
          <Choices
            options={[
              { value: "no", label: "없어요" },
              { value: "yes", label: "있어요" },
            ]}
            value={s.hasDebt ? "yes" : "no"}
            onPick={(v) => set("hasDebt", v === "yes")}
          />
          {s.hasDebt && <MoneyInput label="월 상환액" value={s.debtMonthly} onChange={(v) => set("debtMonthly", v)} />}
        </div>
      ),
    },
    {
      q: `매달 쓰고 남는 금화는 약 ${free.toLocaleString("ko-KR")}만원이오. 그중 금고에 넣을 금화는?`,
      ok: s.monthlySaving > 0,
      body: (
        <MoneyInput
          label="월 저축액"
          value={s.monthlySaving}
          onChange={(v) => set("monthlySaving", v)}
          hint={s.monthlySaving > free ? "남는 돈보다 많아요. 무리하지 않는 게 좋아요." : "남는 돈 안에서 정하면 오래 갈 수 있어요."}
        />
      ),
    },
    {
      q: "마왕성까지 몇 년 안에 도착하고 싶은가?",
      ok: s.years > 0 && s.years <= 50,
      body: <MoneyInput label="목표 기한" unit="년" value={s.years} onChange={(v) => set("years", v)} />,
    },
    {
      q: "위험한 던전(원금 손실 가능)에 들어갈 용기가 있는가?",
      ok: true,
      body: <Choices options={toChoices(RISK_LABEL)} value={s.riskStyle} onPick={(v) => set("riskStyle", v)} />,
    },
    {
      q: "금화를 한동안 금고에 묶어 둬도 괜찮은가?",
      ok: true,
      body: (
        <Choices
          options={[
            { value: "yes", label: "괜찮아요" },
            { value: "no", label: "급할 때 꺼낼 수 있어야 해요" },
          ]}
          value={s.lockOk ? "yes" : "no"}
          onPick={(v) => set("lockOk", v === "yes")}
        />
      ),
    },
    {
      q: "지금까지의 여행 실력은?",
      ok: true,
      body: <Choices options={toChoices(HABIT_LABEL)} value={s.habit} onPick={(v) => set("habit", v)} />,
    },
    {
      q: "그대의 가장 큰 적은?",
      ok: true,
      body: <Choices options={toChoices(ENEMY_LABEL)} value={s.enemy} onPick={(v) => set("enemy", v)} />,
    },
  ];

  const cur = quests[step];
  const last = step === quests.length - 1;
  const go = () => {
    if (!cur.ok) return;
    if (!last) return setStep(step + 1);
    // 마지막: 답변으로 시나리오를 추천해서 저장
    onSave({ ...s, goal: GOAL_AMOUNT, name: s.name.trim(), periodMode: "years", scenario: recommendScenario(s) });
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        go();
      }}
    >
      <p className="text-sm font-bold">
        퀘스트 {step + 1} / {quests.length}
      </p>
      <div className="h-3 border-4 border-ink bg-white">
        <div className="h-full bg-grass" style={{ width: `${((step + 1) / quests.length) * 100}%` }} />
      </div>

      <div className="pixel-box flex items-start gap-3 p-4">
        <div className="shrink-0">
          <PixelHero size={3} />
        </div>
        <p className="text-base leading-relaxed">{cur.q}</p>
      </div>

      {cur.body}

      <div className="flex gap-3">
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="pixel-btn bg-white px-4 py-3">
            ◀ 이전
          </button>
        )}
        <button
          type="submit"
          disabled={!cur.ok}
          className="pixel-btn flex-1 bg-yellow-300 py-3 font-bold disabled:bg-gray-300 disabled:text-gray-500"
        >
          {last ? "원정 계획서 받기 ▶" : "다음 ▶"}
        </button>
      </div>
    </form>
  );
}
