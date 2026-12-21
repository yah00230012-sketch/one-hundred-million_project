"use client";
// 내 정보 수정: 설문 답변을 다시 고치는 화면 (설문을 끝낸 사람만 들어올 수 있어요)
import Link from "next/link";
import { useRouter } from "next/navigation";
import NeedSettings from "@/components/NeedSettings";
import QuestForm from "@/components/QuestForm";
import { useHydrated, useStored, SETTINGS_KEY } from "@/lib/storage";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [saved, setSaved] = useStored<Settings | null>(SETTINGS_KEY, null);
  if (!hydrated) return null;
  if (!saved) return <NeedSettings />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">내 정보 수정</h1>
        <Link href="/" className="text-sm underline">
          취소
        </Link>
      </div>
      <QuestForm
        initial={{ ...DEFAULT_SETTINGS, ...saved }}
        onSave={(s) => {
          setSaved(s);
          router.push("/");
        }}
      />
    </div>
  );
}
