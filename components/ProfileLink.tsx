"use client";
// 헤더 우측 상단 '내 정보 수정' 버튼 (설문을 끝낸 뒤에만 보여요)
import Link from "next/link";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import type { Settings } from "@/lib/types";

export default function ProfileLink() {
  const hydrated = useHydrated();
  const [saved] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated || !saved) return null;
  return (
    <Link href="/profile" className="pixel-btn absolute right-3 top-3 bg-white px-2 py-1 text-xs">
      내 정보 수정
    </Link>
  );
}
