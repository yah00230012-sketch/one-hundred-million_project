// 희귀도별 연출이 붙은 무기 카드. 일반=회색, 고급=초록, 희귀=파랑+반짝임,
// 영웅=보라 후광+둥실, 전설=무지개 테두리+금빛 광선+빛 쓸림+불씨 (CSS는 app/globals.css의 .rc-*)
import type { ReactNode } from "react";
import WeaponSprite from "./WeaponSprite";
import { RARITY_LABEL, RARITY_STAR, rarityIndex } from "@/lib/gacha";
import type { Item } from "@/lib/weapons";

interface Props {
  item: Item;
  no?: number; // 도감 번호
  big?: boolean; // 뽑기 결과처럼 크게 보여 줄 때
  dim?: boolean; // 아직 못 얻은 무기(어둡게)
  reveal?: boolean; // 등장 연출(반짝 커지며 나타남)
  onClick?: () => void;
  children?: ReactNode; // 카드 아래에 붙일 내용(보유 개수 등)
}

/** 전설용 불씨 5개와 빛 쓸림 (영웅 미만에는 없어요) */
function Sparks({ idx }: { idx: number }) {
  if (idx < 4) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <i
          key={i}
          className="rc-spark"
          style={{ left: `${12 + i * 18}%`, bottom: `${8 + (i % 2) * 14}%`, animationDelay: `${i * 0.4}s` }}
        />
      ))}
      <i className="rc-shine" />
    </>
  );
}

export default function RarityCard({ item, no, big, dim, reveal, onClick, children }: Props) {
  const idx = rarityIndex(item.rarity);
  const cls = `rc rc-${idx}${big ? " rc-big" : ""}${dim ? " rc-dim" : ""}${reveal ? " rc-reveal" : ""}`;
  const inner = (
    <>
      <div className="rc-art">
        <span className="rc-rk">
          {RARITY_STAR[item.rarity]} {RARITY_LABEL[item.rarity]}
        </span>
        {no !== undefined && <span className="rc-no">No.{String(no).padStart(2, "0")}</span>}
        <WeaponSprite item={item} size={big ? 8 : 5} className="rc-sprite" />
        <Sparks idx={idx} />
      </div>
      <h3 className="rc-name">{item.name}</h3>
      <div className="rc-st">{item.stat}</div>
      <p className="rc-desc">{item.desc}</p>
      {children}
    </>
  );
  return onClick ? (
    <button type="button" onClick={onClick} className={cls} aria-label={`${item.name}, ${RARITY_LABEL[item.rarity]}`}>
      {inner}
    </button>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
