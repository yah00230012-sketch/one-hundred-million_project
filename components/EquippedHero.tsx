"use client";
// 지금 장착한 무기를 들고 있는 용사 (헤더, 홈 화면, 장비 화면용)
// attackable: 용사를 누르면 무기를 휘둘러요. autoAttack: 가만히 있어도 가끔 휘둘러요.
import { useEffect, useRef, useState } from "react";
import PixelHero from "./PixelHero";
import { EMPTY_GACHA, migrateGacha, type GachaState } from "@/lib/gacha";
import { useHydrated, useStored, GACHA_KEY } from "@/lib/storage";

/** 공격 모션 길이(ms). hero-motion.css의 0.6초보다 조금 길게 잡아요. */
const ATTACK_MS = 700;
/** 자동 공격 간격(ms) */
const AUTO_MS = 4500;

export default function EquippedHero({
  size = 5,
  attackable = false,
  autoAttack = false,
}: {
  size?: number;
  attackable?: boolean;
  autoAttack?: boolean;
}) {
  const hydrated = useHydrated();
  const [g] = useStored<GachaState>(GACHA_KEY, EMPTY_GACHA);
  // 예전 id로 저장된 값도 새 id로 바꿔서 보여 줘요
  const weaponId = hydrated ? migrateGacha(g).equipped : null;

  const [attacking, setAttacking] = useState(false);

  // 공격이 시작되면 모션이 끝날 때쯤 다시 평소 상태로 돌려요
  useEffect(() => {
    if (!attacking) return;
    const t = setTimeout(() => setAttacking(false), ATTACK_MS);
    return () => clearTimeout(t);
  }, [attacking]);

  // 무기를 바꿔 끼면 한 번 휘둘러서 보여 줘요 (처음 화면이 열릴 때는 제외)
  const prevWeapon = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!hydrated) return;
    if (attackable && prevWeapon.current !== undefined && prevWeapon.current !== weaponId && weaponId) {
      const t = setTimeout(() => setAttacking(true), 500); // 장착 연출이 끝난 뒤에
      prevWeapon.current = weaponId;
      return () => clearTimeout(t);
    }
    prevWeapon.current = weaponId;
  }, [hydrated, attackable, weaponId]);

  // 가끔 저절로 휘둘러요
  useEffect(() => {
    if (!autoAttack || !weaponId) return;
    const id = setInterval(() => setAttacking(true), AUTO_MS);
    return () => clearInterval(id);
  }, [autoAttack, weaponId]);

  const hero = <PixelHero size={size} weaponId={weaponId} reserveWeapon attacking={attacking} />;
  if (!attackable) return hero;
  return (
    <button
      type="button"
      onClick={() => !attacking && setAttacking(true)}
      aria-label="용사를 눌러 무기를 휘둘러 보기"
      className="block cursor-pointer bg-transparent p-0"
    >
      {hero}
    </button>
  );
}
