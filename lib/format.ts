// 화면에 보여줄 글자 모양을 만드는 함수들

/**
 * 금액(만원)을 읽기 쉬운 글자로 바꿉니다. 소수는 반올림해요.
 * 1만원 이상 1억 미만: '1,234만원' / 1억 이상: '1억', '1억 2,345만원'
 */
export function formatMan(value: number): string {
  const n = Math.round(Number.isFinite(value) ? value : 0);
  if (n >= 10000) {
    const eok = Math.floor(n / 10000);
    const rest = n % 10000;
    const head = `${eok.toLocaleString("ko-KR")}억`;
    return rest === 0 ? head : `${head} ${rest.toLocaleString("ko-KR")}만원`;
  }
  return `${n.toLocaleString("ko-KR")}만원`;
}

/** 개월 수를 '4년 4개월' 모양으로 바꿉니다. */
export function formatMonths(months: number): string {
  const m = Math.round(months);
  const y = Math.floor(m / 12);
  const r = m % 12;
  if (y === 0) return `${r}개월`;
  if (r === 0) return `${y}년`;
  return `${y}년 ${r}개월`;
}

/** 날짜를 '2031년 4월' 모양으로 바꿉니다. */
export function formatYearMonth(d: Date): string {
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
}

/** 오늘 기준 '이번 달'을 'YYYY-MM' 문자열로 돌려줍니다. */
export function currentMonthKey(now = new Date()): string {
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${now.getFullYear()}-${m}`;
}
