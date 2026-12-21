"use client";
// 지금 장착한 무기를 들고 있는 용사 (헤더, 홈 화면, 장비 화면용)
import PixelHero from "./PixelHero";
import { EMPTY_GACHA, migrateGacha, type GachaState } from "@/lib/gacha";
import { useHydrated, useStored, GACHA_KEY } from "@/lib/storage";

export default function EquippedHero({ size = 5 }: { size?: number }) {
  const hydrated = useHydrated();
  const [g] = useStored<GachaState>(GACHA_KEY, EMPTY_GACHA);
  // 예전 id로 저장된 값도 새 id로 바꿔서 보여 줘요
  return <PixelHero size={size} weaponId={hydrated ? migrateGacha(g).equipped : null} reserveWeapon />;
}
