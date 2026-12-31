import { LeaderboardEntry, SaveFailure } from '../types';

const TIMEOUT_MS = 15000;

const request = async (init: RequestInit = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch('/api/scores', { ...init, signal: controller.signal });
    // 본문까지 받아야 끝난 것으로 보고, 그동안 제한 시간을 유지
    return { status: response.status, ok: response.ok, text: await response.text() };
  } finally {
    clearTimeout(timer);
  }
};

export const fetchScores = async (): Promise<LeaderboardEntry[]> => {
  const { ok, status, text } = await request();
  if (!ok) throw new Error(`HTTP ${status}`);
  return JSON.parse(text).map((row: any) => ({
    id: row.id.toString(),
    name: row.player_name,
    turns: row.turns,
    time: row.time_taken,
    timestamp: new Date(row.created_at).getTime()
  }));
};

// 한 판을 구분하는 번호. 다시 시도할 때 같은 번호를 보내 두 번 저장되지 않게 한다.
// crypto.randomUUID는 http 주소나 오래된 브라우저에서 쓸 수 없다
export const createPlayId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');

// 저장되면 null, 아니면 실패 원인
export const postScore = async (playId: string, name: string, turns: number, time: number): Promise<SaveFailure | null> => {
  if (!navigator.onLine) return 'offline';
  try {
    const { ok, status } = await request({
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player_name: name, turns, time_taken: time, play_id: playId }),
    });
    if (ok) return null;
    console.error(`점수 저장 실패: HTTP ${status}`);
    return status === 400 ? 'rejected' : 'server';
  } catch (e) {
    // 응답만 못 받았을 수 있어 저장 여부를 알 수 없음
    console.error('점수 저장 응답 없음:', e);
    return 'no-response';
  }
};
