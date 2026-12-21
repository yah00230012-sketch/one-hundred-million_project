import Link from "next/link";

export default function NeedSettings() {
  return (
    <div className="rounded-2xl bg-gray-50 p-6 text-center">
      <p className="mb-4 text-gray-600">먼저 시작 설정을 입력해 주세요.</p>
      <Link href="/" className="inline-block rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">
        시작 설정하러 가기
      </Link>
    </div>
  );
}
