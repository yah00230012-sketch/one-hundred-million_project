# 1억 모으기 플래너

사회초년생이 '1억 모으기'를 자기 상황에 맞게 계획하고 진척도를 확인하는 모바일 웹앱입니다.
데이터는 브라우저 localStorage에만 저장됩니다. (로그인/서버 없음)

- 화면: 시작 설정 → 계산 결과 → 진척도
- 스택: Next.js(App Router) + TypeScript + Tailwind, 모바일 우선(390px)
- 계산 로직: `lib/calc.ts`

## 시작하기
```bash
nvm use          # Node 22 (.nvmrc)
npm install
npm run dev      # http://localhost:3000
```

## 스크립트
| 명령 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run lint` | ESLint |
| `npm run typecheck` | 타입 검사 |
| `npm run build` | 프로덕션 빌드 |

## 배포
Vercel에 저장소를 연결하면 됩니다. (설정 변경 불필요)

협업 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

> 투자 조언이 아닌 계산 도구입니다. 수익률은 가정값이며 보장되지 않습니다.
