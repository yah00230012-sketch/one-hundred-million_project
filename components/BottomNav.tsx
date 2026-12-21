"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "시작 설정" },
  { href: "/result", label: "계산 결과" },
  { href: "/progress", label: "진척도" },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed bottom-0 left-1/2 flex h-16 w-full max-w-[430px] -translate-x-1/2 border-t-4 border-ink bg-[#fffdf5]">
      {TABS.map((t) => {
        const active = path === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`flex flex-1 items-center justify-center text-sm font-medium ${
              active ? "text-blue-600" : "text-gray-400"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
