import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

// 서버 전용 — 브라우저에 절대 노출되지 않음 (VITE_ prefix 없음)
const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_ANON_KEY!
);

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // 로컬 개발환경(vercel dev) CORS 허용
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    // GET /api/scores — 리더보드 조회 (레퍼런스의 get_scores())
    if (req.method === 'GET') {
        try {
            const { data, error } = await supabase
                .from('hanbok_scores')
                .select('id, player_name, difficulty, turns, time_taken, created_at')
                .order('turns', { ascending: true })
                .order('time_taken', { ascending: true })
                .limit(100);

            if (error) throw error;
            return res.status(200).json(data);
        } catch (e: any) {
            console.error('[GET /api/scores] Error:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    // POST /api/scores — 점수 저장 (레퍼런스의 save_score())
    if (req.method === 'POST') {
        try {
            const { player_name, difficulty, turns, time_taken } = req.body;

            if (!player_name || !difficulty || turns === undefined || time_taken === undefined) {
                return res.status(400).json({ error: '필수 필드가 누락되었습니다.' });
            }

            const { data, error } = await supabase
                .from('hanbok_scores')
                .insert({ player_name, difficulty, turns, time_taken })
                .select()
                .single();

            if (error) throw error;
            console.log('[POST /api/scores] Saved:', data);
            return res.status(201).json(data);
        } catch (e: any) {
            console.error('[POST /api/scores] Error:', e);
            return res.status(500).json({ error: e.message });
        }
    }

    return res.status(405).json({ error: 'Method not allowed' });
}
