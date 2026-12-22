"use client";
import ChatBox from "@/components/ChatBox";
import NeedSettings from "@/components/NeedSettings";
import { useHydrated, useStored, RECORDS_KEY, SETTINGS_KEY } from "@/lib/storage";
import type { SavingRecord, Settings } from "@/lib/types";

export default function ConsultPage() {
  const hydrated = useHydrated();
  const [s] = useStored<Settings | null>(SETTINGS_KEY, null);
  const [records] = useStored<SavingRecord[]>(RECORDS_KEY, []);
  if (!hydrated) return null;
  if (!s) return <NeedSettings />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">AI 상담소</h1>
      <ChatBox settings={s} records={records} />
    </div>
  );
}
