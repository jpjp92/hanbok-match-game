# 🎎 Hanbok Match Game (한복 매치 게임)

> **A delightful memory matching game featuring cute animals wearing traditional Korean Hanbok.**

![Hanbok Animal Match](https://img.shields.io/badge/Game-Memory_Match-D14D4D?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?style=for-the-badge&logo=supabase)
![Vercel](https://img.shields.io/badge/Vercel-Serverless-000000?style=for-the-badge&logo=vercel)

Hanbok Match is a beautiful, Korean-culture-inspired card matching game. Test your memory while enjoying traditional aesthetics and adorable characters.

---

## ✨ Key Features

- **🐾 10s Card Preview**: A memorization phase at the start of every game to test your brain!
- **🏆 Global Leaderboard**: Save your scores securely to Supabase and compete with others.
- **⚡ Snappy Gameplay**: Optimized card flip speeds (300ms) and mismatch handling for a fluid experience.
- **🎨 Traditional Palette**: Beautiful curated design using Korean-inspired colors (`k-red`, `k-blue`, `k-navy`).
- **📏 Adaptive Layout**: Smart responsive grid that fits Normal (16 cards) and Easy (12 cards) modes neatly on any screen without vertical scrolling on desktop.
- **🔒 Secure Architecture**: Uses Vercel Serverless Functions as a proxy to keep database credentials safe.

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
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
   SUPABASE_ANON_KEY=your_supabase_anon_role_key
   ```

4. **Launch with API Proxy**
   To test the leaderboard and score saving locally, use:
   ```bash
   npm run dev:vercel
   ```
   *This uses `vercel dev` to serve both the Vite frontend and the Serverless API functions.*

---

## 🚦 브랜치와 배포 (Deployment)

| 브랜치 | Vercel 환경 | DB | 화면 표시 |
| :--- | :--- | :--- | :--- |
| `main` | Production | 운영 Supabase | 없음 |
| `staging` | Preview | 스테이징 Supabase | `STAGING` |
| `feature/*`, `fix/*` | Preview | 스테이징 Supabase | `PREVIEW` |

흐름: `feature/*` → PR → `staging`에서 확인 → PR → `main`

`main`과 `staging`으로 가는 PR에서는 GitHub Actions가 타입 검사와 빌드를 실행합니다.

### 최초 1회 설정

1. 스테이징용 Supabase 프로젝트를 만들고 `supabase/create_hanbok_scores.sql`을 실행합니다.
2. Vercel 프로젝트의 환경 변수를 아래처럼 나눕니다.

   | 변수 | Production | Preview |
   | :--- | :--- | :--- |
   | `SUPABASE_URL` | 운영 값 | 스테이징 값 |
   | `SUPABASE_ANON_KEY` | 운영 값 | 스테이징 값 |

3. `main`에서 `staging` 브랜치를 만들어 푸시합니다. 환경 변수는 새 배포부터 적용됩니다.
4. 스테이징에서 저장한 점수가 운영 `/api/scores`에 없는지 확인합니다.

> ⚠️ 2번을 마치기 전에는 Preview에서 저장한 점수가 운영 순위표에 들어갑니다. 화면 표시는 배포 종류만 알려주며 DB 분리를 보장하지 않습니다.

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS (Modern responsive design)
- **Backend**: Vercel Serverless Functions (@vercel/node)
- **Database**: Supabase (PostgreSQL)
- **Design**: Noto Serif KR / Noto Sans KR fonts

---

## 🎨 Design System

| Color | Hex | Role |
| :--- | :--- | :--- |
| **K-Red** | `#D14D4D` | Primary Accent / Hearts |
| **K-Blue** | `#4A6FA5` | Secondary / Easy Mode |
| **K-Navy** | `#1B2A41` | Branding / Heavy Text |
| **K-Bg** | `#F8F5F2` | Traditional Paper Background |

---

## 📄 License

This project is open source. Feel free to use and modify it!
