"use client";
import { useState } from "react";
import { cumulativeSeries, progressPercent, projectedDate, totalSaved } from "@/lib/calc";
import { currentMonthKey, formatMan, formatYearMonth } from "@/lib/format";
import { useHydrated, useStored, RECORDS_KEY, SETTINGS_KEY } from "@/lib/storage";
import type { SavingRecord, Settings } from "@/lib/types";
import NeedSettings from "@/components/NeedSettings";
import MoneyInput from "@/components/MoneyInput";
import ProgressBar from "@/components/ProgressBar";
import AccumChart from "@/components/AccumChart";
import Milestones from "@/components/Milestones";

// 브라우저에서만 그려지도록 바깥 컴포넌트가 준비 여부를 확인해요. (오늘 날짜를 쓰기 때문)
export default function ProgressPage() {
  const hydrated = useHydrated();
  return hydrated ? <ProgressBody /> : null;
}

function ProgressBody() {
  const [s] = useStored<Settings | null>(SETTINGS_KEY, null);
  const [records, setRecords] = useStored<SavingRecord[]>(RECORDS_KEY, []);
  const [month, setMonth] = useState(() => currentMonthKey());
  const [amount, setAmount] = useState(0);

  if (!s) return <NeedSettings />;

  const saved = totalSaved(s, records);
  const percent = progressPercent(saved, s.goal);
  const remain = Math.max(0, s.goal - saved);
  const date = projectedDate(s, records);
  const sorted = [...records].sort((a, b) => b.month.localeCompare(a.month));

  const add = () => {
    if (!month || amount <= 0) return;
    const exist = records.find((r) => r.month === month);
    // 같은 달에 또 기록하면 금액을 합쳐요
    const next = exist
      ? records.map((r) => (r.month === month ? { ...r, amount: r.amount + amount } : r))
      : [...records, { id: crypto.randomUUID(), month, amount }];
    setRecords(next);
    setAmount(0);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">진척도</h1>

      <section className="rounded-2xl border border-gray-200 p-5">
        <div className="mb-2 flex items-end justify-between">
          <span className="text-2xl font-bold">{formatMan(saved)}</span>
          <span className="text-sm text-gray-500">목표 {formatMan(s.goal)}</span>
        </div>
        <ProgressBar percent={percent} />
        <p className="mt-2 text-right text-sm font-semibold text-blue-600">{percent.toFixed(1)}%</p>
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">남은 금액</dt>
            <dd>{formatMan(remain)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">예상 달성일</dt>
            <dd>{remain === 0 ? "달성!" : date ? formatYearMonth(date) : "50년 이상"}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-gray-400">
          지금까지 기록의 월 평균 저축액과 가정 수익률로 계산한 예상치예요.
        </p>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">누적 차트</h2>
        <AccumChart start={s.current} series={cumulativeSeries(s, records)} goal={s.goal} />
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">마일스톤</h2>
        <Milestones saved={saved} />
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">이번 달 저축 기록</h2>
        <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">월</span>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3"
            />
          </label>
          <MoneyInput label="모은 금액" value={amount} onChange={setAmount} />
          <button
            onClick={add}
            disabled={amount <= 0 || !month}
            className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:bg-gray-300"
          >
            기록하기
          </button>
        </div>

        {sorted.length > 0 && (
          <ul className="mt-3 divide-y divide-gray-100">
            {sorted.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-3 text-sm">
                <span>{r.month.replace("-", "년 ")}월</span>
                <span className="flex items-center gap-3">
                  <b>{formatMan(r.amount)}</b>
                  <button
                    onClick={() => setRecords(records.filter((x) => x.id !== r.id))}
                    className="text-gray-400"
                    aria-label={`${r.month} 기록 삭제`}
                  >
                    삭제
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
