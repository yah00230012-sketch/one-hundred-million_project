"use client";
// 하단 탭. 설문(퀘스트)을 끝내기 전에는 '결과', '진척도' 탭이 잠겨 있어요.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import type { Settings } from "@/lib/types";

const TABS = [
  { href: "/", label: "홈", locked: false },
  { href: "/result", label: "계산 결과", locked: true },
  { href: "/progress", label: "진척도", locked: true },
];

export default function BottomNav() {
  const path = usePathname();
  const hydrated = useHydrated();
  const [saved] = useStored<Settings | null>(SETTINGS_KEY, null);
  const done = hydrated && saved !== null;

  return (
    <nav className="fixed bottom-0 left-1/2 flex h-16 w-full max-w-[430px] -translate-x-1/2 border-t-4 border-ink bg-[#fffdf5]">
      {TABS.map((t) => {
        const active = path === t.href;
        const cls = "flex flex-1 items-center justify-center text-sm font-medium";
        if (t.locked && !done) {
          return (
            <span key={t.href} className={`${cls} cursor-not-allowed text-gray-300`} aria-disabled="true">
              🔒 {t.label}
            </span>
          );
        }
        return (
          <Link key={t.href} href={t.href} className={`${cls} ${active ? "bg-yellow-300 font-bold text-ink" : "text-gray-500"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
