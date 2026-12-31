# UI 친화성 개선 계획 (UI Friendliness Improvement Plan)

> **상태 (2026-12-31):** 초기 버전(Easy·Normal, Tailwind CDN)을 기준으로 쓴 계획입니다.
> 본문의 줄 번호와 코드 예시는 현재 코드와 다릅니다. 진행 상황은 [체크리스트](#5-작업-순서-및-체크리스트)를 보세요.

---

## 목차

1. [요약](#1-요약)
2. [P0 — 즉시 수정 (버그성 · 저비용 고효과)](#2-p0--즉시-수정-버그성--저비용-고효과)
3. [P1 — 접근성 및 플레이 피드백](#3-p1--접근성-및-플레이-피드백)
4. [P2 — 현지화 · 메타데이터 · 다듬기](#4-p2--현지화--메타데이터--다듬기)
5. [작업 순서 및 체크리스트](#5-작업-순서-및-체크리스트)
6. [검증 방법](#6-검증-방법)
7. [범위 밖 (이번 계획에서 제외)](#7-범위-밖-이번-계획에서-제외)

---

## 1. 요약

| 우선순위 | 항목 수 | 핵심 내용 | 예상 규모 |
| :--- | :--- | :--- | :--- |
| **P0** | 4 | 동작하지 않는 CSS 클래스 정리, 모달 흔들림 제거, 프리뷰 Skip, 파괴적 동작 확인, 저장/로딩 상태 표시 | 소 (1~2시간) |
| **P1** | 6 | 키보드 조작 · ARIA · 포커스, 매치 성공/실패 피드백, 진행률, 아이콘 중복, 모바일 그리드 | 중 (3~4시간) |
| **P2** | 4 | 한국어 문구, 메타태그/favicon, reduced-motion, 대비·타이포·닉네임 입력 | 중 (2~3시간) |

가장 큰 결손은 두 가지입니다.

1. **의도한 UI가 실제로 렌더링되지 않는 죽은 클래스**가 5곳에 존재하고, 모달 등장 애니메이션에 무한 루프 애니메이션이 잘못 연결되어 있음.
2. **키보드·스크린리더로는 게임을 진행할 수 없음** (카드가 `div onClick`).

---

## 2. P0 — 즉시 수정 (버그성 · 저비용 고효과)

### P0-1. 정의되지 않은 유틸리티/애니메이션 클래스 정리

현재 코드가 참조하지만 Tailwind config(`index.html`)와 `index.css` 어디에도 정의가 없는 클래스들입니다. 결과적으로 **아무 효과가 없습니다.**

| 클래스 | 사용처 | 현 상태 | 조치 |
| :--- | :--- | :--- | :--- |
| `animate-fadeIn` | `Modal.tsx:8`, `Leaderboard.tsx:40`, `StartScreen.tsx:13` | keyframe 미정의 → 페이드인 없음 | `index.html` Tailwind config에 `fadeIn` / `fadeInUp` keyframe + animation 등록 |
| `custom-scrollbar` | `App.tsx:317`, `Leaderboard.tsx:96` | `index.css`는 전역 `::-webkit-scrollbar`만 정의 | `index.css`에 `.custom-scrollbar::-webkit-scrollbar{...}` 추가 (또는 클래스 제거) |
| `tap-highlight-transparent` | `Card.tsx:18` | 미정의 (실제 효과는 `index.css`의 `body` 규칙이 담당) | 클래스 제거 |

추가 조치:

```js
// index.html — tailwind.config.theme.extend
keyframes: {
  fadeIn:   { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
  fadeInUp: { '0%': { opacity: '0', transform: 'translateY(12px) scale(.97)' },
              '100%': { opacity: '1', transform: 'translateY(0) scale(1)' } },
  pop:      { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.06)' } },
  shake:    { '0%,100%': { transform: 'translateX(0)' },
              '25%': { transform: 'translateX(-4px)' }, '75%': { transform: 'translateX(4px)' } },
},
animation: {
  fadeIn:   'fadeIn .18s ease-out both',
  fadeInUp: 'fadeInUp .22s ease-out both',
  pop:      'pop .3s ease-out',
  shake:    'shake .3s ease-in-out',
},
```

### P0-2. 모달의 무한 흔들림 제거

`animate-float`는 `index.html:51`에 정의된 **`3s ease-in-out infinite`** 애니메이션입니다. 이것이 두 모달의 *등장* 애니메이션으로 사용되고 있어, 승리 모달과 리더보드가 표시되는 동안 계속 위아래로 움직입니다. 기록을 읽는 화면이라 특히 방해됩니다.

- `Modal.tsx:11` — `animate-float` → `animate-fadeInUp`
- `Leaderboard.tsx:45` — `animate-float` → `animate-fadeInUp`
- `animate-float` 자체는 유지 (장식용으로 재사용 가능)

### P0-3. 프리뷰 Skip + 파괴적 동작 확인

**프리뷰 강제 대기 (`App.tsx:85-92`)**
10초 카운트다운을 건너뛸 수 없어 재도전 시마다 매번 10초를 기다려야 합니다. 반복 플레이의 가장 큰 마찰 요인.

- 스탯 바 프리뷰 영역에 `준비 완료 / Skip` 버튼 추가 → `setIsPreviewing(false)` + `setPreviewCountdown(0)`
- 키보드 `Space`/`Enter`로도 스킵 가능하게

**진행 중 파괴적 동작에 확인 없음 (`App.tsx:241` 뒤로가기, `App.tsx:260` 재시작)**
두 버튼 모두 한 번의 클릭으로 진행 중인 게임과 기록을 즉시 소멸시킵니다.

- 조건: `gameState === 'playing' && turns > 0 && !isWon` 일 때만 확인 요청
- 방식: 인라인 확인 팝오버(권장) 또는 공통 `ConfirmDialog` 컴포넌트
- 프리뷰 중/턴 0에서는 확인 없이 바로 실행 (불필요한 마찰 방지)

### P0-4. 저장 결과 · 리더보드 로딩/에러 상태 노출

현재 사용자에게 아무것도 보이지 않고 콘솔에만 기록됩니다.

| 위치 | 현 상태 | 조치 |
| :--- | :--- | :--- |
| `App.tsx:180` `console.log('✅ 점수가 저장되었습니다.')` | 사용자 인지 불가 | 토스트: "기록이 저장되었습니다" |
| `App.tsx:182` `console.error('❌ 점수 저장 실패...')` | 사용자 인지 불가 | 토스트: "오프라인 저장됨 — 순위표에는 반영되지 않습니다" |
| `App.tsx:55` `console.warn('/api/scores 로드 실패...')` | 조용히 localStorage 폴백 | 리더보드에 배너: "최신 순위를 불러올 수 없어 기기에 저장된 기록을 표시합니다" + 다시 시도 |
| `Leaderboard.tsx:100` `No records yet` | 로딩 중에도 "기록 없음"으로 보임 | `isLoading` 상태 추가 → 스켈레톤 3~5행 |

구현 메모:
- `App.tsx`에 `scoresStatus: 'loading' | 'ok' | 'fallback' | 'error'` 상태 추가 후 `Leaderboard`에 prop 전달
- 토스트는 의존성 없이 `App.tsx` 내 간단한 `toast` 상태 + 3초 자동 소멸 (`role="status"`)

---

## 3. P1 — 접근성 및 플레이 피드백

### P1-1. 카드 키보드 조작 및 스크린리더 지원

`Card.tsx:18`의 카드는 `<div onClick>`이므로 **마우스·터치 외에는 조작이 불가능**합니다.

```tsx
// components/Card.tsx
<div
  role="button"
  tabIndex={disabled || flipped ? -1 : 0}
  aria-pressed={flipped}
  aria-label={flipped ? `카드 ${index + 1}, 공개됨` : `카드 ${index + 1}, 뒷면`}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick(); }
  }}
  className="... focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-k-blue/60 rounded-xl md:rounded-3xl"
>
```

- `alt="card front"` (`Card.tsx:87`) → 앞면 이미지는 `alt=""` + 컨테이너의 `aria-label`이 의미를 담당
- `<img>` 자체는 `aria-hidden` 처리하여 중복 낭독 방지
- `CardProps`에 `index: number` 추가 (`types.ts`), `App.tsx:320-327` 매핑에서 전달

### P1-2. 모달 접근성 (Modal + Leaderboard 공통)

- `role="dialog"` `aria-modal="true"` `aria-labelledby` 부여
- **Escape 키로 닫기** — 리더보드는 필수, 승리 모달은 배경 클릭도 안 되므로 특히 필요
- 열릴 때 첫 액션 버튼에 포커스, 닫힐 때 트리거로 포커스 복귀
- 열려 있는 동안 포커스 트랩 (`Tab` 순환) + `document.body.style.overflow = 'hidden'`
- 공통 로직은 `hooks/useDialog.ts` 또는 `components/Dialog.tsx`로 추출

### P1-3. 게임 상태의 스크린리더 전달

- 스탯 바(턴/시간) 컨테이너에 `aria-live="polite"` `aria-atomic="true"`
- 프리뷰 카운트다운은 `aria-live="polite"` (매초 낭독 방지를 위해 3·2·1만 갱신하는 별도 영역 권장)
- 매치 성공 / 게임 종료를 알리는 시각적 숨김 라이브 영역 추가:
  `"짝을 맞췄습니다. 남은 짝 5"`, `"완료! 12턴, 48초"`
- `App.tsx:221`의 루트 `select-none` → 카드 그리드에만 적용하도록 축소 (닉네임·기록 텍스트는 선택/복사 가능해야 함)

### P1-4. 매치 성공/실패 피드백 및 진행률

현재는 카드가 그냥 열린 채로 남아 성공/실패 구분이 약합니다.

- **성공**: `card.matched` 시 `animate-pop` + `ring-2 ring-k-yellow` 잔상, 이후 약간 흐리게(`opacity-90`)
- **실패**: 뒤집히기 전 `animate-shake` (오답 대기 시간 내에 재생)
- **오답 대기 시간 조정** — `App.tsx:200`의 `500ms`는 플립 300ms를 감안하면 두 번째 카드를 알아볼 시간이 200ms뿐. **700~800ms**로 상향
- **진행률 표시** — 스탯 바에 `매치 3/8` 텍스트 또는 얇은 진행 바 추가
- **터치 햅틱** — 매치 성공 시 `navigator.vibrate?.(10)` (지원 기기 한정, reduced-motion과 무관)

### P1-5. 아이콘 중복 및 이미지 로딩

- **Turns 스탯 아이콘이 재시작 버튼과 완전히 동일한 새로고침 화살표**입니다 (`App.tsx:291` vs `App.tsx:265`). 같은 화면에 같은 아이콘이 다른 의미로 쓰이므로, Turns는 다른 아이콘(예: 스와이프/손가락/카드 아이콘)으로 교체
- `Card.tsx:89`의 `loading="lazy"`는 `App.tsx:117-120`의 프리로드 로직과 상충 → 첫 플립에서 흰 카드가 보일 수 있으므로 **제거** (또는 `decoding="async"`만 유지)
- `Card.tsx:52,69,73`의 `border-[${knotColor}]` / `bg-[${knotColor}]` — 템플릿 문자열 임의값은 스캐너가 잡지 못하는 취약 패턴이고 두 난이도 값이 모두 `#E6B33D`로 동일. `border-k-yellow` / `bg-k-yellow`로 교체하고 `knotColor` 변수 제거

### P1-6. 모바일 레이아웃

- **Easy 모드 그리드** — `App.tsx:318`이 12장/16장 모두 `grid-cols-4` 고정. 320~360px 폭에서 카드가 불필요하게 작아짐
  → Easy: `grid-cols-3 sm:grid-cols-4`, Normal: `grid-cols-4` 유지
- **프리뷰 스탯 바** (`App.tsx:272-287`) — [이모지 + 2줄 텍스트 + 진행 바]를 한 줄에 배치해 좁은 화면에서 진행 바가 거의 사라짐
  → 모바일은 텍스트 위 / 진행 바 아래 2단, `sm:` 이상에서 현재의 1단 유지
- **터치 타깃** — 뒤로가기 버튼(`App.tsx:241`, `p-1 px-2.5`)이 44×44px 미만 → `min-h-11 min-w-11`
- **가로 모드** — 루트가 `h-dvh overflow-hidden`(`App.tsx:221`)이고 헤더가 `flex-shrink-0`이라 낮은 높이에서 카드 영역이 과도하게 눌림. 헤더에 `landscape:` 축약 스타일 적용 검토

---

## 4. P2 — 현지화 · 메타데이터 · 다듬기

### P2-1. 한국어 문구

주 사용자는 한국어권(README·코드 주석 모두 한국어)인데 **UI 문구는 전부 영어**입니다.

| 위치 | 현재 | 제안 |
| :--- | :--- | :--- |
| `StartScreen.tsx:33` | `Nickname` | `닉네임` |
| `StartScreen.tsx:37` | `Enter Nickname` | `닉네임을 입력하세요` |
| `StartScreen.tsx:24` | `Choose your challenge` | `난이도를 선택하세요` |
| `App.tsx:276` | `Memorize the cards!` | `카드를 기억하세요!` |
| `App.tsx:277` | `Starting in {n}s` | `{n}초 후 시작` |
| `App.tsx:295`, `274` | `Turns` / `Time` | `턴` / `시간` |
| `Modal.tsx:24` | `Mission Complete!` | `{playerName}님, 완료!` (개인화 포함) |
| `Leaderboard.tsx:51` | `HALL OF FAME` | `명예의 전당` |
| `Leaderboard.tsx:100` | `No records yet.` | `아직 기록이 없습니다` |
| `Leaderboard.tsx:133` | `Back to Game` | `닫기` |

- 문구는 `constants.ts` 또는 `i18n/ko.ts`로 분리해 하드코딩 제거
- 브랜드명 `Hanbok Match`와 난이도 `EASY/NORMAL`은 영문 유지 (디자인 의도)
- 여력이 되면 `ko`/`en` 토글까지 (문구 분리가 선행 조건)

### P2-2. 메타데이터 · 문서 정보

`index.html` 현황: `lang="en"`, description/OG/favicon 전부 없음.

- `<html lang="ko">`
- `<meta name="description">`, `<meta name="theme-color" content="#D14D4D">`
- OG 태그 (`og:title`, `og:description`, `og:image`) — 카카오톡/링크 공유 시 미리보기
- `favicon` + `apple-touch-icon` (현재 브라우저 기본 아이콘)
- `<title>`을 `한복 매치 · Hanbok Match`로

### P2-3. 모션 민감성 대응

3D 플립 + 무한 float + `blur-3xl` 장식은 멀미를 유발할 수 있는 조합입니다.

```css
/* index.css */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}
```
- 플립은 회전 대신 크로스페이드로 대체하는 분기 검토 (선택)

### P2-4. 대비 · 타이포 · 닉네임 입력

**대비/크기** — `text-[10px]` 라벨이 다수이고 `text-stone-400`(#a8a29e) on 흰 배경은 약 2.5:1로 WCAG AA(4.5:1) 미달.
→ 라벨 최소 11~12px, 색상 `text-stone-500` 이상 (해당 위치: `App.tsx:276,295,302`, `StartScreen.tsx:33`, `Leaderboard.tsx:88`)

**닉네임 입력** (`StartScreen.tsx:34-42`)
- `maxLength={12}` — 현재 제한이 없어 긴 이름이 리더보드 행 레이아웃을 파괴
- **Enter 키로 시작** — 현재 Enter가 아무 동작도 하지 않음 (`<form onSubmit>` 또는 `onKeyDown`)
- **직전 닉네임 기억** — `localStorage['hanbok-nickname']`, 매번 재입력 요구 제거
- label(`닉네임`)과 placeholder(`닉네임을 입력하세요`)의 의미 중복 정리
- 서버측 방어: `api/scores.ts:44`의 검증에 `player_name` 길이 상한 추가

---

## 5. 작업 순서 및 체크리스트

### 1단계 — 기반 (P0)
- [x] `fadeIn`/`fadeInUp`/`pop`/`shake` 애니메이션 등록 (`tailwind.config`)
- [x] `tap-highlight-transparent`와 무한 반복 `animate-float` 제거
- [x] 프리뷰 Skip 버튼
- [x] 재시작 / 메뉴 복귀 확인 (진행 중일 때만)
- [x] 점수 저장 상태와 실패 원인별 안내, 다시 시도 (토스트 대신 완료 화면에 표시)
- [x] 순위표의 불러오는 중 · 실패 · 기록 없음 구분, 다시 시도
- [x] 효과가 없는 `custom-scrollbar` 클래스 제거

### 2단계 — 접근성 & 피드백 (P1)
- [ ] 카드를 키보드와 스크린리더로 조작
- [ ] 결과 창과 순위표: `role="dialog"`, Escape로 닫기, 포커스 이동·복귀 (확인 창은 `role`과 Escape 적용됨)
- [ ] 짝 맞춤과 단계 완료를 알리는 `aria-live` 영역
- [ ] `select-none`을 카드 판으로 한정
- [x] 매치 성공 `pop`, 실패 `shake`, 오답 대기 800ms
- [x] 진행률(Pairs) 표시
- [x] 재시작 버튼과 겹치던 Turns 아이콘 제거
- [x] `loading="lazy"`와 `knotColor` 제거
- [x] 모바일 카드 배치, 가로 화면, 뒤로가기·재시작 버튼 44px

### 3단계 — 현지화 & 마무리 (P2)
- [x] UI 문구는 영어로 유지하기로 결정. 공유 미리보기만 한국어
- [x] description/theme-color/OG/favicon
- [ ] 동작 줄이기 설정 대응 (`pop`·`shake`만 적용됨. 뒤집기와 창 등장은 남음)
- [ ] 라벨 대비·크기 상향 (`text-stone-400`, `text-[10px]`). 시작 화면은 완료, 게임 화면·완료 화면·순위표가 남음
- [x] 닉네임 필수 입력 · 최대 12자 · Enter 시작 · 기억 (+ API 길이 검증)

---

## 6. 검증 방법

| 항목 | 방법 |
| :--- | :--- |
| 빌드 | `npm run build` — TypeScript 오류 0 |
| 키보드 | 마우스 없이 시작 → 카드 매칭 → 리더보드 열기/닫기까지 전 과정 가능 |
| 스크린리더 | VoiceOver/NVDA로 턴·시간·매치 성공·게임 종료 낭독 확인 |
| 모바일 | 360×640 / 390×844 / 가로 모드에서 세로 스크롤 없이 그리드 노출 |
| 대비 | 라벨·본문 텍스트 4.5:1 이상 (DevTools 또는 axe) |
| 오프라인 | DevTools Network Offline → 리더보드 배너 + 저장 실패 토스트 표시 |
| 모션 | OS "동작 줄이기" 활성 시 플립·페이드가 즉시 완료되는지 |

---

## 7. 범위 밖 (이번 계획에서 제외)

아래는 UI 친화성 개선과 별개의 기능/구조 변경이므로 이 계획에 포함하지 않았습니다.

- **Hard 난이도 추가** (20장 이상) — 게임 밸런싱 결정 필요
- **사운드 효과** — 에셋 확보 및 음소거 설정 UI가 선행돼야 함
- **점수 산식 변경** — 현재 정렬은 턴 → 시간 → 최신순(`Leaderboard.tsx:20-25`). 종합 점수제로 바꾸려면 기존 기록과의 호환 정책 필요
- **리더보드 기록 중복 제거 / 개인 최고 기록만 표시** — DB 스키마·쿼리 변경 동반
- **점수 저장 서버 검증** — 클라이언트가 임의 값을 POST할 수 있음(`api/scores.ts:44`). 보안 과제로 별도 처리 권장
- **PWA / 오프라인 설치** — 서비스 워커 도입은 별도 작업
