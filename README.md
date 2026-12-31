# 한복 매치 (Hanbok Match)

한복을 입은 동물 친구들의 짝을 맞추는 카드 기억력 게임입니다. 휴대폰과 PC 브라우저에서 바로 할 수 있습니다.

**플레이: https://hanbok-match.vercel.app**

![한복 매치](public/og-image.jpg)

| 시작 | 게임 | 순위표 |
| :---: | :---: | :---: |
| <img src="docs/images/start.jpg" width="240" alt="시작 화면"> | <img src="docs/images/play.jpg" width="240" alt="3단계 게임 화면"> | <img src="docs/images/leaderboard.jpg" width="240" alt="순위표 화면"> |

순위표 사진의 기록은 예시입니다.

## 게임 방법

1. 닉네임을 입력하고 시작합니다. 닉네임은 다음 방문 때 자동으로 채워집니다.
2. 단계가 시작되면 카드가 잠시 공개됩니다. 다 외웠으면 `Skip`을 누릅니다.
3. 카드를 두 장씩 뒤집어 짝을 모두 맞추면 다음 단계로 넘어갑니다.
4. 5단계까지 모두 깨면 점수가 순위표에 저장됩니다.

| 단계 | 짝 | 카드 | 공개 시간 |
| :---: | :---: | :---: | :---: |
| 1 | 3 | 6 | 3초 |
| 2 | 4 | 8 | 4초 |
| 3 | 6 | 12 | 6초 |
| 4 | 8 | 16 | 8초 |
| 5 | 10 | 20 | 10초 |

턴과 시간은 5단계 동안 누적됩니다. 순위는 턴이 적은 순서이고, 턴이 같으면 시간이 짧은 순서입니다.

키보드로는 방향키로 카드를 고르고 `Enter`나 `Space`로 뒤집습니다. 화면 읽기 프로그램과 기기의 동작 줄이기 설정도 지원합니다.

## 기술 구성

| 구분 | 사용 기술 |
| :--- | :--- |
| 화면 | React 19, TypeScript, Vite 6, Tailwind CSS 3 |
| 서버 | Vercel Functions (`api/scores.ts`) |
| DB | Supabase (PostgreSQL) |
| 테스트 | Vitest, Testing Library |

브라우저는 DB에 직접 접속하지 않습니다. 점수 조회와 저장은 모두 서버 함수를 거칩니다.

```text
App.tsx            게임 진행과 상태
stages.ts          단계별 짝 수, 열 수, 공개 시간
constants.ts       카드 그림 목록과 이름
components/        화면 구성 요소
lib/               점수 요청, 그림 미리 받기, 창의 포커스 관리
api/scores.ts      점수 조회와 저장 (서버)
supabase/          DB 생성 SQL
docs/              DB 문서와 개선 계획
```

## 로컬에서 실행

Node.js 24를 권장합니다. CI와 같은 버전입니다.

```bash
git clone https://github.com/jpjp92/hanbok-match-game.git
cd hanbok-match-game
npm install
npm run dev
```

http://localhost:3000 에서 게임을 할 수 있습니다. 이 방법으로는 서버 함수가 실행되지 않아 순위표와 점수 저장은 실패로 표시됩니다.

### 점수 저장까지 실행

1. Supabase SQL Editor에서 `supabase/create_hanbok_match.sql`을 실행합니다.
2. Supabase의 Data API 설정에서 **Exposed schemas**에 `hanbok_match`를 추가합니다.
3. 프로젝트 폴더에 `.env.local` 파일을 만듭니다.

   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_service_role_key
   ```

   이름과 달리 `SUPABASE_ANON_KEY`에는 서버 전용 `service_role` 키를 넣습니다. 이 키는 커밋하거나 `VITE_`로 시작하는 변수에 넣지 마세요.
4. [Vercel CLI](https://vercel.com/docs/cli)를 설치하고 `npm run dev:vercel`로 실행합니다.

### 명령어

| 명령어 | 내용 |
| :--- | :--- |
| `npm run dev` | 화면만 실행 |
| `npm run dev:vercel` | 화면과 서버 함수를 함께 실행 |
| `npm run typecheck` | 타입 검사 |
| `npm test` | 테스트 |
| `npm run build` | 배포용 빌드 |

## 브랜치와 배포

`feature/*` 브랜치에서 작업하고 PR로 `dev`에 머지해 확인한 뒤, `dev`를 `main`에 머지합니다.

| 브랜치 | Vercel 환경 | 화면 표시 |
| :--- | :--- | :--- |
| `main` | Production | 없음 |
| `dev`, 작업 브랜치 | Preview | `PREVIEW` |

`main`과 `dev`로 가는 PR에서는 GitHub Actions가 타입 검사, 테스트, 빌드를 실행합니다.

> PoC 단계라 모든 환경이 같은 DB를 사용합니다. Preview에서 저장한 점수도 실제 순위표에 표시됩니다.

## 문서

- [DB 구성과 쿼리](docs/DATABASE.md)
- [개선 계획](docs/IMPROVEMENT_PLAN.md)
- [UI 개선 계획](docs/UI_IMPROVEMENT_PLAN.md)

## 라이선스

자유롭게 사용하고 수정할 수 있습니다.
