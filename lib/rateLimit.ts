// AI 상담 호출 횟수 제한. 서버 메모리에만 기록해요. (서버가 다시 켜지면 초기화돼요)
// 서버리스 환경에서는 서버 인스턴스마다 따로 세기 때문에 완벽하지는 않아요.
// 진짜 비용 상한은 Anthropic Console의 월 사용 한도로 꼭 함께 걸어 주세요.

export const PER_MINUTE = 10; // 한 사람이 1분에 보낼 수 있는 횟수
export const PER_DAY = 100; // 한 사람이 하루(24시간)에 보낼 수 있는 횟수
export const GLOBAL_PER_DAY = 3000; // 서버 전체가 하루에 받을 수 있는 횟수 (비용 안전망)

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const MAX_TRACKED = 10_000; // 기억해 둘 사람 수 상한 (메모리 보호)

const hits = new Map<string, number[]>();
let globalHits: number[] = [];

export type RateResult = { ok: true } | { ok: false; retryAfterSec: number; message: string };

/** 요청한 사람을 구분하는 값. 배포 서비스가 붙여 주는 IP 헤더를 써요. */
export function clientKey(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || req.headers.get("x-real-ip") || "unknown";
}

// 24시간이 지난 기록은 버려요
function prune(list: number[], now: number): number[] {
  let i = 0;
  while (i < list.length && now - list[i] >= DAY) i++;
  return i === 0 ? list : list.slice(i);
}

function waitSec(oldest: number, windowMs: number, now: number): number {
  return Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
}

/** 한 번의 호출을 세고, 허용되는지 알려 줘요. 허용되지 않으면 세지 않아요. */
export function checkRate(key: string, now: number = Date.now()): RateResult {
  globalHits = prune(globalHits, now);
  if (globalHits.length >= GLOBAL_PER_DAY) {
    return {
      ok: false,
      retryAfterSec: waitSec(globalHits[0], DAY, now),
      message: "오늘은 상담이 너무 많아서 잠시 쉬고 있어요. 내일 다시 이용해 주세요.",
    };
  }

  const mine = prune(hits.get(key) ?? [], now);

  const recent = mine.filter((t) => now - t < MINUTE);
  if (recent.length >= PER_MINUTE) {
    return {
      ok: false,
      retryAfterSec: waitSec(recent[0], MINUTE, now),
      message: "질문이 너무 빨라요. 잠시 뒤에 다시 물어봐 주세요.",
    };
  }
  if (mine.length >= PER_DAY) {
    return {
      ok: false,
      retryAfterSec: waitSec(mine[0], DAY, now),
      message: `오늘 상담 가능한 횟수(${PER_DAY}번)를 모두 썼어요. 내일 다시 이용해 주세요.`,
    };
  }

  mine.push(now);
  hits.set(key, mine);
  globalHits.push(now);

  // 기억하는 사람이 너무 많아지면 오래된 기록부터 정리해요
  if (hits.size > MAX_TRACKED) {
    for (const [k, list] of hits) {
      if (prune(list, now).length === 0) hits.delete(k);
    }
    // 그래도 많으면 가장 먼저 들어온 사람부터 잊어요
    for (const k of hits.keys()) {
      if (hits.size <= MAX_TRACKED) break;
      hits.delete(k);
    }
  }
  return { ok: true };
}
