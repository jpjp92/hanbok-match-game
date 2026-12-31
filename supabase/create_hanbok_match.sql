-- =============================================
-- hanbok-match-game 전용 스키마와 순위표
-- 1) Supabase SQL Editor에서 실행하세요 (여러 번 실행해도 안전)
-- 2) API 설정의 Exposed schemas에 hanbok_match를 추가하세요
-- 이전 기록이 있는 public.hanbok_scores는 건드리지 않습니다
-- =============================================

BEGIN;

CREATE SCHEMA IF NOT EXISTS hanbok_match;

-- 모든 단계를 깬 기록. 최소 턴 31은 모든 단계의 짝 수 합계 (stages.ts)
CREATE TABLE IF NOT EXISTS hanbok_match.scores (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_name TEXT        NOT NULL CHECK (char_length(player_name) BETWEEN 1 AND 12),
  turns       INTEGER     NOT NULL CHECK (turns BETWEEN 31 AND 9999),
  time_taken  INTEGER     NOT NULL CHECK (time_taken BETWEEN 0 AND 86400),  -- 초 단위
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 한 판에 하나씩 붙는 번호. 같은 판의 점수가 두 번 저장되지 않게 한다 (이 열이 생기기 전 기록은 NULL)
ALTER TABLE hanbok_match.scores
  ADD COLUMN IF NOT EXISTS play_id UUID UNIQUE;

-- 순위표 정렬과 같은 순서
CREATE INDEX IF NOT EXISTS scores_ranking_idx
  ON hanbok_match.scores (turns, time_taken, created_at DESC);

ALTER TABLE hanbok_match.scores ENABLE ROW LEVEL SECURITY;

-- 서버 함수(api/scores.ts)의 service_role 키로만 조회와 등록을 허용한다.
-- 공개용 anon 키로는 접근할 수 없어 점수 검사를 거치지 않은 등록을 막는다
DROP POLICY IF EXISTS "Allow public read" ON hanbok_match.scores;
DROP POLICY IF EXISTS "Allow public insert" ON hanbok_match.scores;
REVOKE ALL ON hanbok_match.scores FROM anon, authenticated;
REVOKE ALL ON SCHEMA hanbok_match FROM anon, authenticated;

GRANT USAGE ON SCHEMA hanbok_match TO service_role;
GRANT SELECT ON hanbok_match.scores TO service_role;
GRANT INSERT (player_name, turns, time_taken, play_id) ON hanbok_match.scores TO service_role;

-- 서버가 바뀐 구조를 바로 알게 한다
NOTIFY pgrst, 'reload schema';

COMMIT;
