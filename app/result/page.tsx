"use client";
import { compareScenarios, targetMonths } from "@/lib/calc";
import { formatMan, formatMonths, formatYearMonth } from "@/lib/format";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import { SCENARIO_LABEL, type ScenarioKey, type Settings } from "@/lib/types";
import NeedSettings from "@/components/NeedSettings";

export default function ResultPage() {
  const hydrated = useHydrated();
  const [s, setS] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated) return null;
  if (!s) return <NeedSettings />;

  const results = compareScenarios(s);
  const main = results.find((r) => r.key === s.scenario)!;
  const period = targetMonths(s);

  const setRate = (k: ScenarioKey, v: number) =>
    setS({ ...s, rates: { ...s.rates, [k]: Math.max(0, Math.min(30, v)) } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">계산 결과</h1>

      <section className="rounded-2xl bg-blue-600 p-5 text-white">
        <p className="text-sm opacity-80">{SCENARIO_LABEL[s.scenario]}(연 {main.rate}%) 기준</p>
        <p className="mt-1 text-sm">{formatMan(s.goal)} 도달 예상 시점</p>
        <p className="text-3xl font-bold">
          {main.months === null ? "50년 이상 걸려요" : main.months === 0 ? "이미 달성!" : formatYearMonth(main.date!)}
        </p>
        {main.months !== null && main.months > 0 && (
          <p className="text-sm opacity-90">지금부터 약 {formatMonths(main.months)} 뒤</p>
        )}
      </section>

      <section className="rounded-2xl border border-gray-200 p-5">
        <p className="text-sm text-gray-500">{formatMonths(period)} 안에 맞추려면</p>
        <p className="text-2xl font-bold">매달 {formatMan(main.requiredMonthly)} 저축</p>
        <p className="mt-1 text-sm text-gray-500">
          지금 계획은 매달 {formatMan(s.monthlySaving)}
          {main.requiredMonthly > s.monthlySaving
            ? ` → ${formatMan(main.requiredMonthly - s.monthlySaving)} 더 필요해요.`
            : " → 충분히 가능한 계획이에요."}
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">시나리오 비교</h2>
        <div className="space-y-3">
          {results.map((r) => (
            <div
              key={r.key}
              className={`rounded-2xl border p-4 ${r.key === s.scenario ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{SCENARIO_LABEL[r.key]}</span>
                <label className="flex items-center gap-1 text-sm text-gray-600">
                  연
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    min="0"
                    max="30"
                    value={r.rate}
                    onChange={(e) => setRate(r.key, Number(e.target.value) || 0)}
                    className="w-16 rounded-lg border border-gray-300 bg-white px-2 py-1 text-right"
                  />
                  %
                </label>
              </div>
              <dl className="mt-3 space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-gray-500">도달 예상</dt>
                  <dd>{r.months === null ? "50년 이상" : r.months === 0 ? "달성" : `${formatYearMonth(r.date!)} (${formatMonths(r.months)})`}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">{formatMonths(period)} 뒤 예상 금액</dt>
                  <dd>{formatMan(r.finalAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">필요 월 저축액</dt>
                  <dd>{formatMan(r.requiredMonthly)}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-gray-400">
          ※ 수익률은 가정값이며 보장이 아닙니다. 숫자를 눌러 직접 바꿔 보세요.
        </p>
      </section>
    </div>
  );
}
