# Hanbok Match

A memory card game where you match pairs of animal friends dressed in hanbok, traditional Korean clothing. It runs in the browser on phones and computers.

**Play: https://hanbok-match.vercel.app**

![Hanbok Match](public/og-image.jpg)

| Start | Game | Leaderboard |
| :---: | :---: | :---: |
| <img src="docs/images/start.jpg" width="240" alt="Start screen"> | <img src="docs/images/play.jpg" width="240" alt="Stage 3 in play"> | <img src="docs/images/leaderboard.jpg" width="240" alt="Leaderboard"> |

The records in the leaderboard screenshot are examples.

## How to Play

1. Choose Korean or English, enter a nickname and start. Both are remembered for your next visit. Korean is the default.
2. Each stage begins by showing all the cards for a few seconds. Press `Skip` once you have memorized them.
3. Flip two cards at a time. Match every pair to move on to the next stage.
4. Clear all 5 stages to save your score to the leaderboard.

| Stage | Pairs | Cards | Preview |
| :---: | :---: | :---: | :---: |
| 1 | 3 | 6 | 3s |
| 2 | 4 | 8 | 4s |
| 3 | 6 | 12 | 6s |
| 4 | 8 | 16 | 8s |
| 5 | 10 | 20 | 10s |

Turns and time add up across all 5 stages. Fewer turns rank higher, and ties are broken by the shorter time.

On a keyboard, use the arrow keys to choose a card and `Enter` or `Space` to flip it. The game also supports screen readers and the reduced motion setting on your device.

## Tech Stack

| Area | Technology |
| :--- | :--- |
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 3 |
| Server | Vercel Functions (`api/scores.ts`) |
| Database | Supabase (PostgreSQL) |
| Tests | Vitest, Testing Library |

The browser never connects to the database directly. All scores are read and saved through the server function.

```text
App.tsx            Game flow and state
stages.ts          Pairs, columns and preview time for each stage
constants.ts       Card images
components/        UI components
lib/               Korean and English text, score requests, image preloading, dialog focus
api/scores.ts      Reads and saves scores (server)
supabase/          SQL for creating the database
docs/              Database notes and improvement plans
```

## Run Locally

Node.js 24 is recommended, the same version CI uses.

```bash
git clone https://github.com/jpjp92/hanbok-match-game.git
cd hanbok-match-game
npm install
npm run dev
```

Open http://localhost:3000 to play. The server function does not run this way, so the leaderboard and score saving will show an error.

### Run with Score Saving

1. Run `supabase/create_hanbok_match.sql` in the Supabase SQL Editor.
2. In the Supabase Data API settings, add `hanbok_match` to **Exposed schemas**.
3. Create a `.env.local` file in the project folder.

   ```env
   SUPABASE_URL=your_supabase_project_url
   SUPABASE_ANON_KEY=your_supabase_service_role_key
   ```

   Despite its name, `SUPABASE_ANON_KEY` takes the server-only `service_role` key. Never commit this key or put it in a variable that starts with `VITE_`.
4. Install the [Vercel CLI](https://vercel.com/docs/cli) and run `npm run dev:vercel`.

### Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Run the frontend only |
| `npm run dev:vercel` | Run the frontend and the server function |
| `npm run typecheck` | Check types |
| `npm test` | Run the tests |
| `npm run build` | Build for production |

## Branches and Deployment

Work happens on `feature/*` branches. Each one is merged into `dev` through a pull request and checked there, then `dev` is merged into `main`.

| Branch | Vercel environment | On-screen badge |
| :--- | :--- | :--- |
| `main` | Production | None |
| `dev` and working branches | Preview | `PREVIEW` |

GitHub Actions runs the type check, tests and build on pull requests to `main` and `dev`.

> This is a proof of concept, so every environment shares one database. Scores saved from a Preview deployment also appear on the live leaderboard.

## Documentation

These documents are in Korean.

- [Database setup and queries](docs/DATABASE.md)
- [Improvement plan](docs/IMPROVEMENT_PLAN.md)
- [UI improvement plan](docs/UI_IMPROVEMENT_PLAN.md)

## License

You are free to use and modify this project.
