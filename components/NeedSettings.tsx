import Link from "next/link";

// 설문을 끝내지 않고 결과/진척도 화면에 들어왔을 때 보이는 안내
export default function NeedSettings() {
  return (
    <div className="pixel-box p-6 text-center">
      <p className="mb-1 text-lg font-bold">🔒 잠긴 화면이에요</p>
      <p className="mb-4 text-gray-600">먼저 홈에서 용사의 퀘스트(설문)를 끝내야 열려요.</p>
      <Link href="/" className="pixel-btn inline-block bg-yellow-300 px-5 py-3 font-bold">
        퀘스트 하러 가기 ▶
      </Link>
    </div>
  );
}
