"use client";
// 하단 탭. 설문(퀘스트)을 끝낸 뒤에만 나타나요.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import type { Settings } from "@/lib/types";

const TABS = [
  { href: "/", label: "홈" },
  { href: "/result", label: "계산 결과" },
  { href: "/progress", label: "진척도" },
  { href: "/equipment", label: "장비" },
  { href: "/gacha", label: "뽑기" },
  { href: "/consult", label: "상담" },
];

export default function BottomNav() {
  const path = usePathname();
  const hydrated = useHydrated();
  const [saved] = useStored<Settings | null>(SETTINGS_KEY, null);
  // 설문을 끝내기 전에는 탭이 아예 보이지 않아요
  if (!hydrated || !saved) return null;

  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex h-16 w-full max-w-[430px] -translate-x-1/2 border-t-4 border-ink bg-[#fffdf5]">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          className={`flex flex-1 items-center justify-center text-xs font-medium ${
            path === t.href ? "bg-yellow-300 font-bold text-ink" : "text-gray-500"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
