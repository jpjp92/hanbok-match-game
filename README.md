# 🎎 Hanbok Match Game (한복 매치 게임)

> **A delightful memory matching game featuring cute animals wearing traditional Korean Hanbok.**

![Hanbok Animal Match](https://img.shields.io/badge/Game-Memory_Match-D14D4D?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)
![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?style=for-the-badge&logo=vercel)

Hanbok Match is a beautiful, Korean-culture-inspired card matching game. Test your memory while enjoying traditional aesthetics and adorable characters.

---

## ✨ Key Features

- **🪜 5 Stages**: Match 3, 4, 6, 8, then 10 pairs. Turns and time add up across all stages.
- **🐾 Card Preview**: A memorization phase at the start of every stage (3 to 10 seconds). Skip it when you are ready.
- **🏆 Global Leaderboard**: Save your scores securely to Supabase and compete with others. Only runs that clear all stages are saved.
- **⚡ Snappy Gameplay**: Optimized card flip speeds (300ms) and mismatch handling for a fluid experience.
- **🎨 Traditional Palette**: Beautiful curated design using Korean-inspired colors (`k-red`, `k-blue`, `k-navy`).
- **📏 Adaptive Layout**: The card frame keeps the same size and position in every stage and fits any screen without scrolling.
- **🔒 Secure Architecture**: Uses Vercel Serverless Functions as a proxy to keep database credentials safe.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v24 권장, CI·Vercel과 동일)
- [npm](https://www.npmjs.com/)
- [Vercel CLI](https://vercel.com/docs/cli) (for local API testing)

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/jpjp92/hanbok-match-game.git
   cd hanbok-match-game
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file:
   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_service_role_key  # 서버 전용. 이름과 달리 service_role 키를 넣는다
   ```

4. **Database Setup**
   1. Run `supabase/create_hanbok_match.sql` in the Supabase SQL Editor.
   2. Add `hanbok_match` to **Exposed schemas** in the Supabase API settings.

   `supabase/create_hanbok_scores.sql` is the old Easy/Normal table. The game no longer uses it.

5. **Launch with API Proxy**
   To test the leaderboard and score saving locally, use:
   ```bash
   npm run dev:vercel
   ```
   *This uses `vercel dev` to serve both the Vite frontend and the Serverless API functions.*

---

## 🚦 브랜치와 배포 (Deployment)

| 브랜치 | Vercel 환경 | 화면 표시 |
| :--- | :--- | :--- |
| `main` | Production | 없음 |
| `dev` | Preview | `PREVIEW` |
| `feature/*`, `fix/*` | Preview | `PREVIEW` |

흐름: `feature/*` → PR → `dev`에서 확인 → PR → `main`

`main`과 `dev`로 가는 PR에서는 GitHub Actions가 타입 검사, 테스트, 빌드를 실행합니다.

DB 구성과 쿼리는 [docs/DATABASE.md](docs/DATABASE.md), 남은 작업은 [docs/IMPROVEMENT_PLAN.md](docs/IMPROVEMENT_PLAN.md)를 참고하세요.

> PoC 단계라 모든 환경이 같은 Supabase DB를 사용합니다. Preview에서 저장한 점수도 실제 순위표에 표시됩니다.

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS (Modern responsive design)
- **Backend**: Vercel Serverless Functions
- **Database**: Supabase (PostgreSQL)
- **Design**: Noto Serif KR / Noto Sans KR fonts

---

## 🎨 Design System

| Color | Hex | Role |
| :--- | :--- | :--- |
| **K-Red** | `#D14D4D` | Primary Accent / Hearts |
| **K-Blue** | `#4A6FA5` | Secondary / Odd Stages |
| **K-Navy** | `#1B2A41` | Branding / Heavy Text |
| **K-Bg** | `#F8F5F2` | Traditional Paper Background |

---

## 📄 License

This project is open source. Feel free to use and modify it!
