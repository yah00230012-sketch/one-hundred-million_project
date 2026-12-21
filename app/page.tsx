"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import MoneyInput from "@/components/MoneyInput";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import { DEFAULT_SETTINGS, SCENARIO_LABEL, type ScenarioKey, type Settings } from "@/lib/types";

function SettingsForm({ initial, onSave }: { initial: Settings; onSave: (s: Settings) => void }) {
  const [s, setS] = useState<Settings>(initial);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));

  const periodOk = s.periodMode === "years" ? s.years > 0 : s.targetAge > s.currentAge;
  const valid = s.monthlySaving > 0 && s.goal > 0 && periodOk;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(s);
      }}
    >
      <MoneyInput label="월 소득" value={s.income} onChange={(v) => set("income", v)} />
      <MoneyInput
        label="월 저축 가능액"
        value={s.monthlySaving}
        onChange={(v) => set("monthlySaving", v)}
        hint={s.income > 0 && s.monthlySaving > s.income ? "월 소득보다 커요. 다시 확인해 주세요." : undefined}
      />
      <MoneyInput label="현재 모은 금액" value={s.current} onChange={(v) => set("current", v)} />
      <MoneyInput label="목표 금액" value={s.goal} onChange={(v) => set("goal", v)} hint="기본값은 1억(10,000만원)이에요." />

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">목표 기간</span>
        <div className="mb-2 grid grid-cols-2 gap-2">
          {(["years", "age"] as const).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => set("periodMode", m)}
              className={`rounded-xl border py-2 text-sm ${
                s.periodMode === m ? "border-blue-600 bg-blue-50 font-semibold text-blue-700" : "border-gray-300 text-gray-500"
              }`}
            >
              {m === "years" ? "기간(년)으로" : "목표 나이로"}
            </button>
          ))}
        </div>
        {s.periodMode === "years" ? (
          <MoneyInput label="몇 년 안에?" unit="년" value={s.years} onChange={(v) => set("years", v)} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <MoneyInput label="현재 나이" unit="세" value={s.currentAge} onChange={(v) => set("currentAge", v)} />
            <MoneyInput
              label="목표 나이"
              unit="세"
              value={s.targetAge}
              onChange={(v) => set("targetAge", v)}
              hint={s.targetAge <= s.currentAge ? "현재 나이보다 커야 해요." : undefined}
            />
          </div>
        )}
      </div>

      <div>
        <span className="mb-1 block text-sm font-medium text-gray-700">시나리오</span>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(SCENARIO_LABEL) as ScenarioKey[]).map((k) => (
            <button
              type="button"
              key={k}
              onClick={() => set("scenario", k)}
              className={`rounded-xl border py-3 text-sm ${
                s.scenario === k ? "border-blue-600 bg-blue-50 font-semibold text-blue-700" : "border-gray-300 text-gray-500"
              }`}
            >
              {SCENARIO_LABEL[k]}
              <span className="block text-xs font-normal">연 {s.rates[k]}%</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="w-full rounded-xl bg-blue-600 py-4 text-lg font-semibold text-white disabled:bg-gray-300"
      >
        계산하기
      </button>
    </form>
  );
}

export default function Home() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [saved, setSaved] = useStored<Settings | null>(SETTINGS_KEY, null);

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">1억 모으기 시작하기</h1>
      <p className="mb-6 text-sm text-gray-500">내 상황을 입력하면 목표까지의 길을 계산해 드려요.</p>
      {hydrated ? (
        <SettingsForm
          initial={saved ?? DEFAULT_SETTINGS}
          onSave={(s) => {
            setSaved(s);
            router.push("/result");
          }}
        />
      ) : null}
    </div>
  );
}
