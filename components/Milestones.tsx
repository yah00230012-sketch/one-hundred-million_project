import { milestoneStatus } from "@/lib/calc";
import { formatMan } from "@/lib/format";

export default function Milestones({ saved }: { saved: number }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {milestoneStatus(saved).map((m) => (
        <li
          key={m.amount}
          className={`rounded-xl border px-3 py-3 text-center text-sm ${
            m.done
              ? "border-blue-200 bg-blue-50 font-semibold text-blue-700"
              : "border-gray-200 text-gray-400"
          }`}
        >
          {m.done ? "🏅 달성 " : "🔒 "}
          {formatMan(m.amount)}
        </li>
      ))}
    </ul>
  );
}
