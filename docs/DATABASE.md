# DB 구성과 쿼리 모음

쿼리는 Supabase **SQL Editor**에서 실행한다. 모든 환경(운영, Preview)이 같은 DB를 쓰므로 실행하면 운영에 바로 적용된다.

## 1. 구성

| 테이블 | 내용 | 상태 |
| :--- | :--- | :--- |
| `hanbok_match.scores` | 5단계를 모두 깬 기록 | 사용 중 |
| `public.hanbok_scores` | 이전 Easy·Normal 기록 | 보관용. 게임에서 쓰지 않음 |

- 브라우저는 DB에 직접 접속하지 않고 서버 함수(`api/scores.ts`)를 거친다.
- 서버는 Vercel 환경 변수 `SUPABASE_URL`, `SUPABASE_ANON_KEY`로 접속한다. **이름과 달리 `SUPABASE_ANON_KEY`에는 서버 전용 `service_role` 키가 들어 있다.** `VITE_`로 시작하는 변수에 넣으면 브라우저에 노출되므로 넣지 않는다.
- `play_id`는 한 판에 하나씩 붙는 번호다. 다시 시도해도 같은 번호를 보내므로 같은 판이 두 번 저장되지 않는다. 이 열이 생기기 전 기록은 비어 있다.
- `hanbok_match`는 `service_role`만 조회와 등록을 할 수 있다. 수정과 삭제는 SQL Editor에서만 한다.

## 2. 처음 설정

1. [`supabase/create_hanbok_match.sql`](../supabase/create_hanbok_match.sql)을 실행한다. 여러 번 실행해도 안전하다.
2. **Integrations → Data API → Settings → Exposed schemas**에 `hanbok_match`를 추가하고 저장한다. 다른 스키마는 해제하지 않는다.
3. `/api/scores`를 열어 `[]` 또는 기록이 나오는지 확인한다.

## 3. 조회

순위표 (게임 화면과 같은 순서)

```sql
SELECT id, player_name, turns, time_taken, created_at
FROM hanbok_match.scores
ORDER BY turns, time_taken, created_at DESC
LIMIT 10;
```

최근 기록 (한국 시간)

```sql
SELECT id, player_name, turns, time_taken,
       created_at AT TIME ZONE 'Asia/Seoul' AS created_at_kst
FROM hanbok_match.scores
ORDER BY created_at DESC
LIMIT 20;
```

날짜별 완주 수와 평균

```sql
SELECT (created_at AT TIME ZONE 'Asia/Seoul')::date AS day,
       count(*) AS clears,
       round(avg(turns), 1) AS avg_turns,
       round(avg(time_taken), 1) AS avg_seconds
FROM hanbok_match.scores
GROUP BY day
ORDER BY day DESC;
```

이전 Easy·Normal 순위표 (`easy`를 `normal`로 바꿔 조회)

```sql
SELECT id, player_name, turns, time_taken, created_at
FROM public.hanbok_scores
WHERE difficulty = 'easy'
ORDER BY turns, time_taken, created_at DESC
LIMIT 10;
```

## 4. 테스트 기록 삭제

삭제한 기록은 되돌릴 수 없다. 먼저 조회로 `id`와 닉네임을 확인하고, 둘 다 조건에 넣는다. `RETURNING`에 지운 기록이 표시된다.

```sql
DELETE FROM hanbok_match.scores
WHERE id = 1 AND player_name = '닉네임'
RETURNING *;
```

## 5. 권한 확인

`service_role`만 모두 `true`이고 나머지는 모두 `false`여야 한다.

```sql
SELECT r.rolname AS role,
       has_schema_privilege(r.rolname, 'hanbok_match', 'USAGE') AS schema_usage,
       has_table_privilege(r.rolname, 'hanbok_match.scores', 'SELECT') AS can_select,
       has_column_privilege(r.rolname, 'hanbok_match.scores', 'turns', 'INSERT') AS can_insert
FROM pg_roles r
WHERE r.rolname IN ('anon', 'authenticated', 'service_role')
ORDER BY r.rolname;
```

테이블 제한 조건 확인

```sql
SELECT conname, pg_get_constraintdef(oid) AS definition
FROM pg_constraint
WHERE conrelid = 'hanbok_match.scores'::regclass AND contype = 'c'
ORDER BY conname;
```

## 6. 오류가 날 때

`/api/scores`가 500이면 Vercel 로그에서 `code`를 확인한다.

| 로그 | 원인 | 해결 |
| :--- | :--- | :--- |
| `PGRST106` Invalid schema | Exposed schemas에 `hanbok_match`가 없음 | 2-2 설정 |
| `42501` permission denied | 접속한 키에 권한이 없음 | 5번으로 권한을 확인하고 2-1 SQL을 다시 실행. 권한이 정상이면 Vercel의 키 종류 확인 |
| `PGRST204` 또는 `42703` play_id 열 없음 | `play_id` 열을 추가하기 전 구조 | 2-1 SQL을 다시 실행. 기존 기록은 그대로 유지됨 |
| `23514` check constraint | 저장할 값이 제한을 벗어남 | 아래 단계 구성 변경 확인 |

## 7. 단계 구성을 바꿀 때

최소 턴 31은 모든 단계의 짝 수 합계(3+4+6+8+10)다. `stages.ts`의 짝 수를 바꾸면 아래를 함께 바꾼다.

1. `api/scores.ts`의 `MIN_TURNS`
2. `supabase/create_hanbok_match.sql`의 `turns BETWEEN 31 AND 9999`
3. 이미 만든 테이블의 제한 (아래 쿼리의 31을 새 합계로 변경)

합계가 커지면 그보다 적은 턴의 기존 기록 때문에 쿼리가 실패한다. 규칙이 달라져 기록을 서로 비교할 수 없으므로, 기존 기록을 어떻게 할지 먼저 정한다.

```sql
BEGIN;

ALTER TABLE hanbok_match.scores
  DROP CONSTRAINT IF EXISTS scores_turns_check;

ALTER TABLE hanbok_match.scores
  ADD CONSTRAINT scores_turns_check CHECK (turns BETWEEN 31 AND 9999);

COMMIT;
```
