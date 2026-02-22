import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Supabase 환경 변수가 설정되지 않았습니다. .env.local을 확인하세요.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// DB 타입 정의 (레퍼런스의 game_scores2 테이블 구조 참고)
export interface GameScore {
    id?: number;
    player_name: string;
    difficulty: 'easy' | 'normal';
    turns: number;
    time_taken: number;
    created_at?: string;
}
