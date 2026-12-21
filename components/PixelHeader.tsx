import EquippedHero from "./EquippedHero";
import ProfileLink from "./ProfileLink";

// 모든 화면 위에 보이는 도트 용사 배너
export default function PixelHeader() {
  return (
    <header className="relative border-b-4 border-ink bg-sky px-4 pt-4">
      <ProfileLink />
      <p className="text-xs text-ink/70">용사의 모험</p>
      <p className="text-xl font-bold text-ink">1억 모으기 퀘스트</p>
      <div className="mt-2 flex justify-end pr-2">
        <EquippedHero size={5} />
      </div>
      {/* 풀밭 */}
      <div className="h-3 bg-grass" />
    </header>
  );
}
