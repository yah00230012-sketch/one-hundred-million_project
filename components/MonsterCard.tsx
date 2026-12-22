// 이달의 몬스터 카드: 이번 달에 모은 금액만큼 체력이 깎이고, 목표를 채우면 물리쳐요.
import MonsterSprite from "./MonsterSprite";
import { battleStatus, type Monster } from "@/lib/monsters";
import { formatMan } from "@/lib/format";

interface Props {
  monster: Monster;
  saved: number; // 이번 달에 모은 금액(만원)
  target: number; // 목표 월 저축액(만원) = 몬스터 체력
  defeatedTotal: number; // 지금까지 물리친 몬스터 수
}

export default function MonsterCard({ monster, saved, target, defeatedTotal }: Props) {
  const b = battleStatus(saved, target);
  // 체력 막대 색: 많이 남으면 빨강, 줄어들면 주황, 거의 끝나면 초록
  const bar = b.hpPercent > 60 ? "#e8434b" : b.hpPercent > 25 ? "#ff8a2b" : "#5fd16b";
  const hurt = !b.defeated && saved > 0;

  return (
    <div className="pixel-box p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-ink/60">이달의 몬스터</p>
        <p className="text-xs text-ink/60">물리친 몬스터 {defeatedTotal}마리</p>
      </div>

      <div className="mt-2 flex items-center gap-3">
        <div className={b.defeated ? "mon-dead" : hurt ? "mon-hurt" : "mon-bob"}>
          <MonsterSprite monster={monster} size={6} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold leading-tight">{monster.name}</p>
          <div className="mt-2 h-4 border-4 border-ink bg-white" role="progressbar" aria-label="몬스터 체력" aria-valuenow={b.hpPercent} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full" style={{ width: `${b.hpPercent}%`, background: bar }} />
          </div>
          <p className="mt-1 text-xs text-ink/70">
            {b.defeated ? "HP 0 · 쓰러뜨렸다!" : `HP ${formatMan(b.hpLeft)} 남음 (이번 달 ${formatMan(saved)} / ${formatMan(target)})`}
          </p>
        </div>
      </div>

      <p className="mt-3 border-t-4 border-ink/10 pt-3 text-xs leading-relaxed text-ink/80">
        {b.defeated ? `${monster.win} 뽑기권을 받았어요!` : `"${monster.taunt}"`}
      </p>
      {!b.defeated && <p className="mt-1 text-xs font-bold text-ink/70">저축한 금액을 기록하면 몬스터에게 피해를 줘요!</p>}
    </div>
  );
}
