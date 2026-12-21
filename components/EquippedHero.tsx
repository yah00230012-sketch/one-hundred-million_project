"use client";
// 지금 장착한 무기를 들고 있는 용사 (헤더, 홈 화면용)
import PixelHero from "./PixelHero";
import { EMPTY_GACHA, type GachaState } from "@/lib/gacha";
import { useHydrated, useStored, GACHA_KEY } from "@/lib/storage";

export default function EquippedHero({ size = 5 }: { size?: number }) {
  const hydrated = useHydrated();
  const [g] = useStored<GachaState>(GACHA_KEY, EMPTY_GACHA);
  return <PixelHero size={size} weaponId={hydrated ? g.equipped : null} />;
}
