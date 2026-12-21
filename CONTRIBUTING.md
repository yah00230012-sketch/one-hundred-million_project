# 협업 가이드

## 브랜치·PR
- `main`에 직접 푸시하지 않고, 작업별 브랜치(`feature/기능명`, `fix/내용`)에서 PR을 올립니다.
- PR은 최소 1명 리뷰 후 머지합니다. CI(lint·typecheck·build)가 통과해야 해요.
- 커밋 메시지는 한국어로, 무엇을 왜 바꿨는지 한 줄 요약 + 필요하면 상세 설명.

## 코드 규칙
- UI 텍스트는 모두 한국어, 금액은 **만원 단위 숫자**로 다루고 표시는 `formatMan()`(`1,234만원`)을 씁니다.
- 계산 로직은 `lib/calc.ts`에만 두고, 함수마다 쉬운 한국어 주석을 답니다. 화면 컴포넌트에 계산식을 직접 쓰지 않아요.
- localStorage 접근은 `lib/storage.ts`의 `useStored`를 통해서만 합니다.
- 푸터의 "투자 조언이 아닌 계산 도구" 안내 문구는 지우지 않습니다.

## 폴더 역할
- `app/` 화면(라우트), `components/` 공용 UI, `lib/` 계산·포맷·저장 로직

## 작업 나누기 팁
- 화면(`app/*`)과 계산(`lib/calc.ts`)은 파일이 분리되어 있어 동시에 작업해도 충돌이 적어요.
- `package.json`·`package-lock.json` 변경은 PR에 따로 알려 주세요.

## 역할 분담

| 역할 | 브랜치 | 담당 파일 |
| --- | --- | --- |
| **A: 설문 + 공통** | `feature/survey` | `app/page.tsx`, `components/MoneyInput.tsx`, `app/layout.tsx`, `app/globals.css`, `components/BottomNav.tsx`, `components/Footer.tsx`, `lib/types.ts` |
| **B: 설문 이후 화면** | `feature/screens` | `app/result/`, `app/progress/`, `components/Milestones.tsx`, `ProgressBar.tsx`, `AccumChart.tsx`, `lib/calc.ts`, `lib/format.ts` |

(담당자: A = ________, B = ________)

규칙
1. 자기 담당 파일만 수정합니다. 남의 파일을 고쳐야 하면 먼저 말하고 작은 PR로 따로 올립니다.
2. `lib/types.ts`(설문 데이터 모양)를 바꾸면 A가 먼저 PR을 머지하고, B는 `git pull origin main`으로 받은 뒤 사용합니다.
3. B는 설문 완성을 기다리지 않고 브라우저 Console에서 샘플 데이터를 넣어 작업합니다.
   ```js
   localStorage.setItem("oneeok.settings", JSON.stringify({income:250,monthlySaving:100,current:500,goal:10000,periodMode:"years",years:5,currentAge:27,targetAge:32,scenario:"savings",rates:{deposit:3,savings:4,invest:6}}))
   ```
4. 하루 한 번 `git pull origin main`으로 최신 코드를 받습니다.
5. 기능 하나가 끝날 때마다 PR → 상대 리뷰 → 머지. 합친 뒤 설문 → 결과 → 진척도 흐름을 휴대폰으로 같이 확인합니다.
