-- =============================================
-- hanbok-match-game: hanbok_scores 테이블 생성
-- Supabase SQL Editor에서 실행하세요
-- =============================================

CREATE TABLE IF NOT EXISTS public.hanbok_scores (
  id          BIGSERIAL PRIMARY KEY,
  player_name TEXT        NOT NULL,
  difficulty  TEXT        NOT NULL CHECK (difficulty IN ('easy', 'normal')),
  turns       INTEGER     NOT NULL,
  time_taken  INTEGER     NOT NULL,  -- 초 단위
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 인덱스: 리더보드 정렬 최적화 (turns 오름차순, time_taken 오름차순)
CREATE INDEX IF NOT EXISTS idx_hanbok_scores_leaderboard
  ON public.hanbok_scores (difficulty, turns ASC, time_taken ASC);

-- Row Level Security 활성화
ALTER TABLE public.hanbok_scores ENABLE ROW LEVEL SECURITY;

-- 누구나 점수를 조회할 수 있도록 허용
CREATE POLICY "Allow public read"
  ON public.hanbok_scores
  FOR SELECT
  USING (true);

-- 누구나 점수를 등록할 수 있도록 허용 (서버리스 함수 경유)
CREATE POLICY "Allow public insert"
  ON public.hanbok_scores
  FOR INSERT
  WITH CHECK (true);

-- 확인용 쿼리
-- SELECT * FROM public.hanbok_scores ORDER BY turns ASC, time_taken ASC LIMIT 10;
