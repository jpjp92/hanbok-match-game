import type { IncomingMessage, ServerResponse } from 'node:http';
import { createClient } from '@supabase/supabase-js';

// Vercel 서버리스 함수가 Node 기본 객체에 더해 주는 것 중 여기서 쓰는 부분
export type ApiRequest = IncomingMessage & { body: unknown };
export type ApiResponse = ServerResponse & {
    status: (code: number) => ApiResponse;
    json: (body: unknown) => ApiResponse;
};

// 서버 전용 — 브라우저에 절대 노출되지 않음 (VITE_ prefix 없음)
const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!,
    { db: { schema: 'hanbok_match' } } // supabase/create_hanbok_match.sql
);

// 최소 턴 = 모든 단계의 짝 수 합계 (한 번도 틀리지 않은 경우). stages.ts와 일치하는지 테스트로 확인
export const MIN_TURNS = 31;
const MAX_TURNS = 9999;
const MAX_TIME_SECONDS = 24 * 60 * 60;
const MAX_NAME_LENGTH = 12; // StartScreen의 입력 제한과 동일
const PLAY_ID_FORMAT = /^[0-9a-f]{32}$/; // lib/scores.ts의 createPlayId
const UNIQUE_VIOLATION = '23505';
const TOP_COUNT = 10; // 순위표에 표시하는 수와 동일

const isIntegerInRange = (value: unknown, min: number, max: number): value is number =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

type Score = { player_name: string; turns: number; time_taken: number; play_id?: string };

// 유효하면 저장할 값, 아니면 null
const parseScore = (body: unknown): Score | null => {
    if (typeof body !== 'object' || body === null) return null;
    const { player_name, turns, time_taken, play_id } = body as Record<string, unknown>;

    // 배포 전에 열어 둔 Easy·Normal 화면에서 보낸 점수는 섞이지 않게 거절
    if ('difficulty' in body) return null;

    if (typeof player_name !== 'string') return null;
    const name = player_name.trim();
    if (!name || [...name].length > MAX_NAME_LENGTH) return null;

    if (!isIntegerInRange(turns, MIN_TURNS, MAX_TURNS)) return null;
    if (!isIntegerInRange(time_taken, 0, MAX_TIME_SECONDS)) return null;

    // 배포 전에 열어 둔 화면은 번호를 보내지 않으므로 없어도 저장
    if (play_id === undefined) return { player_name: name, turns, time_taken };
    if (typeof play_id !== 'string' || !PLAY_ID_FORMAT.test(play_id)) return null;

    return { player_name: name, turns, time_taken, play_id };
};

const readBody = (req: ApiRequest): unknown => {
    try {
        return req.body; // JSON 형식이 잘못되면 접근할 때 예외 발생
    } catch {
        return null;
    }
};

const getTopScores = async () => {
    const { data, error } = await supabase
        .from('scores')
        .select('id, player_name, turns, time_taken, created_at')
        .order('turns', { ascending: true })
        .order('time_taken', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(TOP_COUNT);

    if (error) throw error;
    return data;
};

export default async function handler(req: ApiRequest, res: ApiResponse) {
    // GET /api/scores — 상위 기록 조회
    if (req.method === 'GET') {
        try {
            return res.status(200).json(await getTopScores());
        } catch (e) {
            console.error('[GET /api/scores] Error:', e);
            return res.status(500).json({ error: '순위표를 불러오지 못했습니다.' });
        }
    }

    // POST /api/scores — 점수 저장
    if (req.method === 'POST') {
        const score = parseScore(readBody(req));
        if (!score) {
            return res.status(400).json({ error: '올바르지 않은 점수입니다.' });
        }

        try {
            const { error } = await supabase.from('scores').insert(score);

            // 이미 저장된 판을 다시 보낸 경우. 저장된 것이므로 성공으로 답한다
            if (error?.code === UNIQUE_VIOLATION) return res.status(200).json({ saved: true });
            if (error) throw error;
            return res.status(201).json({ saved: true });
        } catch (e) {
            console.error('[POST /api/scores] Error:', e);
            return res.status(500).json({ error: '점수를 저장하지 못했습니다.' });
        }
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
}
