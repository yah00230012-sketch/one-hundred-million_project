"use client";
// AI 상담 채팅 화면. 사용자의 계획 요약과 함께 대화 내용을 서버로 보내요.
import { useRef, useState } from "react";
import { buildPlanSummary, type ChatMessage } from "@/lib/consult";
import type { SavingRecord, Settings } from "@/lib/types";

// 상담 주제 버튼. 누르면 label이 말풍선으로 보이고, 서버에는 ask가 질문으로 전달돼요.
const TOPICS = [
  { icon: "📋", label: "내 계획 점검", ask: "내 계획이 현실적인지 점검해 줘. 지금 상황에서 가장 먼저 고쳐야 할 점 하나와 잘하고 있는 점 하나를 알려 줘." },
  { icon: "📅", label: "이번 달 점검", ask: "이번 달 저축 상황을 점검해 줘. 계획 대비 어떤지, 남은 기간 동안 무엇을 하면 좋을지 알려 줘." },
  { icon: "✂️", label: "지출 줄이기", ask: "내 돈 상황과 가장 큰 어려움을 보고, 지출을 줄이는 방법을 내 상황에 맞게 구체적으로 알려 줘." },
  { icon: "⏳", label: "기간 조정", ask: "목표 기간을 줄이거나 늘리고 싶어. 지금 계획에서 어떤 선택지가 있고 각각 월 저축이 얼마나 달라지는지 알려 줘." },
  { icon: "⚖️", label: "예금·적금·투자", ask: "예금, 적금, 투자 중 내 성향과 상황에는 어떤 방식이 어울리는지 비교해 줘. 특정 상품이나 종목은 말하지 말고 방식만 설명해 줘." },
  { icon: "🏆", label: "다음 목표 응원", ask: "지금까지 모은 금액과 다음 마일스톤을 보고, 다음 목표까지 어떻게 가면 좋을지 응원과 함께 알려 줘." },
];

/**
 * 답변 속 **강조** 부분을 노란 형광펜으로 보여 줘요.
 * 글자가 도착하는 중이라 닫는 ** 가 아직 없어도 강조로 처리해요.
 */
function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="bg-yellow-300 px-0.5 font-bold text-ink">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// 말풍선 공통 모양 (도트 테두리 + 그림자)
const BUBBLE = "max-w-[85%] whitespace-pre-wrap border-4 border-ink px-3 py-2 text-sm shadow-[4px_4px_0_var(--color-ink)]";

export default function ChatBox({ settings, records }: { settings: Settings; records: SavingRecord[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollDown = () => bottomRef.current?.scrollIntoView({ behavior: "smooth" });

  // label이 있으면 말풍선에는 label을 보여 주고, 서버에는 content(질문)를 보내요.
  async function send(text: string, label?: string) {
    const content = text.trim();
    if (!content || busy) return;
    const next: ChatMessage[] = [...messages, { role: "user", content, label }];
    setMessages([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      // 오류 안내나 빈 말풍선은 대화 기록으로 보내지 않아요
      const history = next.filter((m) => !m.error && m.content.trim());
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, plan: buildPlanSummary(settings, records) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "상담 서버에 연결하지 못했어요.");
      }
      // 글자가 도착하는 대로 마지막 답변 칸에 이어 붙여요
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...next, { role: "assistant", content: answer }]);
        scrollDown();
      }
      if (!answer.trim()) {
        setMessages([...next, { role: "assistant", content: "(답변을 받지 못했어요. 다시 한 번 눌러 주세요.)", error: true }]);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "오류가 생겼어요.";
      setMessages([...next, { role: "assistant", content: `(${msg})`, error: true }]);
    } finally {
      setBusy(false);
      scrollDown();
    }
  }

  const hero = settings.name || "용사";

  return (
    <div className="space-y-4">
      {/* 상담 요정 소개 */}
      <div className="pixel-box flex items-center gap-3 p-3">
        <span className="grid size-12 shrink-0 place-items-center border-4 border-ink bg-yellow-300 text-2xl">🧚</span>
        <p className="text-sm leading-relaxed">
          <b>상담 요정</b>이에요. {hero}님의 저축 계획을 보고 궁금한 걸 알려 드려요.
        </p>
      </div>

      <div className="space-y-3">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-xs text-gray-500">궁금한 주제를 골라 보세요</p>
            <div className="grid grid-cols-2 gap-2">
              {TOPICS.map((t) => (
                <button
                  key={t.label}
                  onClick={() => send(t.ask, t.label)}
                  disabled={busy}
                  className="pixel-btn bg-[#fffdf5] px-2 py-3 text-sm disabled:opacity-40"
                >
                  <span className="block text-xl">{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={m.role === "user" ? "flex max-w-full flex-col items-end" : "flex max-w-full flex-col items-start"}>
              <span className="mb-1 text-xs text-ink/70">{m.role === "user" ? hero : "상담 요정"}</span>
              <p className={`${BUBBLE} ${m.role === "user" ? "bg-yellow-300" : "bg-[#fffdf5]"}`}>
                {m.role === "assistant" && m.content ? (
                  <Highlighted text={m.content} />
                ) : (
                  (m.label ?? m.content) || <span className="px-blink">...</span>
                )}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* 대화 중에도 주제를 바꿀 수 있게 작은 버튼을 보여 줘요 */}
      {messages.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {TOPICS.map((t) => (
            <button
              key={t.label}
              onClick={() => send(t.ask, t.label)}
              disabled={busy}
              className="pixel-btn shrink-0 bg-[#fffdf5] px-2 py-1 text-xs disabled:opacity-40"
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder="질문을 입력하세요"
          className="min-w-0 flex-1 border-4 border-ink bg-white px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="pixel-btn bg-yellow-300 px-4 text-sm font-bold disabled:opacity-40"
        >
          보내기
        </button>
      </form>

      <div className="flex items-start justify-between gap-3">
        <p className="text-xs leading-relaxed text-gray-500">
          AI 답변은 참고용이며 투자 조언이 아니에요. 대화 내용은 저장되지 않아요.
        </p>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            disabled={busy}
            className="pixel-btn shrink-0 bg-[#fffdf5] px-2 py-1 text-xs disabled:opacity-40"
          >
            대화 지우기
          </button>
        )}
      </div>
    </div>
  );
}
