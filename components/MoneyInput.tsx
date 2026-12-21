"use client";
// 만원 단위 숫자를 입력받는 칸 (천 단위 쉼표 자동)

interface Props {
  label: string;
  value: number;
  onChange: (v: number) => void;
  unit?: string;
  hint?: string;
}

export default function MoneyInput({ label, value, onChange, unit = "만원", hint }: Props) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">{label}</span>
      <div className="flex items-center rounded-xl border border-gray-300 bg-white px-3 focus-within:border-blue-500">
        <input
          inputMode="numeric"
          className="w-full bg-transparent py-3 text-right text-lg outline-none"
          value={value ? value.toLocaleString("ko-KR") : ""}
          placeholder="0"
          onChange={(e) => {
            const n = Number(e.target.value.replace(/[^0-9]/g, ""));
            onChange(Number.isFinite(n) ? n : 0);
          }}
        />
        <span className="ml-2 text-sm text-gray-500">{unit}</span>
      </div>
      {hint && <span className="mt-1 block text-xs text-gray-400">{hint}</span>}
    </label>
  );
}
