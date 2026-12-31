// api/ 안에 두면 Vercel이 서버리스 함수로 배포하므로 tests/에 둔다
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiRequest, ApiResponse } from '../api/scores';
import { STAGES } from '../stages';

type Handler = (req: ApiRequest, res: ApiResponse) => Promise<unknown>;

// 실제 DB 대신 Supabase로 나가는 HTTP 요청을 가로챈다
const dbFetch = vi.fn<typeof fetch>();
let handler: Handler;

beforeAll(async () => {
  vi.stubEnv('SUPABASE_URL', 'http://db.test');
  vi.stubEnv('SUPABASE_ANON_KEY', 'test-key');
  vi.stubGlobal('fetch', dbFetch);
  handler = (await import('../api/scores')).default;
});

afterAll(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

beforeEach(() => {
  dbFetch.mockReset();
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const call = async (req: object) => {
  const result = { status: 0, body: undefined as any, headers: {} as Record<string, unknown> };
  const res = {
    setHeader: (key: string, value: unknown) => { result.headers[key] = value; },
    status: (code: number) => { result.status = code; return res; },
    json: (body: unknown) => { result.body = body; return res; },
  };
  await handler(req as ApiRequest, res as unknown as ApiResponse);
  return result;
};

const valid = { player_name: '한복이', turns: 31, time_taken: 10, play_id: '0123456789abcdef'.repeat(2) };
const post = (body: unknown) => call({ method: 'POST', body });

describe('POST /api/scores', () => {
  it.each([
    ['최소 턴', valid],
    ['번호를 보내지 않는 이전 화면', { player_name: '한복이', turns: 31, time_taken: 10 }],
    ['12자 닉네임', { ...valid, player_name: '가'.repeat(12) }],
  ])('정상 점수를 저장한다: %s', async (_, body) => {
    dbFetch.mockImplementation(async () => json({ id: 1, ...body }, 201));
    expect((await post(body)).status).toBe(201);
    expect(JSON.parse(dbFetch.mock.calls[0][1]!.body as string)).toEqual(body);
    expect(new Headers(dbFetch.mock.calls[0][1]!.headers).get('Content-Profile')).toBe('hanbok_match');
  });

  it('닉네임 앞뒤 공백과 정해지지 않은 필드는 저장하지 않는다', async () => {
    dbFetch.mockImplementation(async () => json({ id: 1 }, 201));
    await post({ ...valid, player_name: '  한복이 ', id: 999, created_at: '2000-01-01' });
    expect(JSON.parse(dbFetch.mock.calls[0][1]!.body as string)).toEqual(valid);
  });

  it.each([
    ['본문 없음', undefined],
    ['잘못된 번호', { ...valid, play_id: 'abc' }],
    ['문자열이 아닌 번호', { ...valid, play_id: null }],
    ['문자열 본문', 'hello'],
    ['빈 닉네임', { ...valid, player_name: '   ' }],
    ['13자 닉네임', { ...valid, player_name: '가'.repeat(13) }],
    ['문자열이 아닌 닉네임', { ...valid, player_name: { a: 1 } }],
    ['이전 Easy 화면의 점수', { ...valid, difficulty: 'easy' }],
    ['최소 턴 미만', { ...valid, turns: 30 }],
    ['음수 턴', { ...valid, turns: -1 }],
    ['소수 턴', { ...valid, turns: 31.5 }],
    ['문자열 턴', { ...valid, turns: '31' }],
    ['너무 큰 턴', { ...valid, turns: 10000 }],
    ['음수 시간', { ...valid, time_taken: -1 }],
    ['시간 누락', { ...valid, time_taken: undefined }],
    ['24시간 초과', { ...valid, time_taken: 86401 }],
  ])('잘못된 점수는 400이고 DB에 요청하지 않는다: %s', async (_, body) => {
    expect((await post(body)).status).toBe(400);
    expect(dbFetch).not.toHaveBeenCalled();
  });

  it('이미 저장된 판이면 성공으로 답한다', async () => {
    dbFetch.mockImplementation(async () => json({ code: '23505', message: 'duplicate key' }, 409));
    expect((await post(valid)).status).toBe(200);
  });

  it('JSON 형식이 잘못되면 400', async () => {
    const req = { method: 'POST', get body() { throw new Error('Invalid JSON'); } };
    expect((await call(req)).status).toBe(400);
  });

  it('DB 오류 내용을 응답에 노출하지 않는다', async () => {
    dbFetch.mockImplementation(async () => json({ message: 'secret detail' }, 400));
    const { status, body } = await post(valid);
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toContain('secret detail');
  });
});

describe('GET /api/scores', () => {
  it('상위 10건 조회한다', async () => {
    dbFetch.mockImplementation(async () => json([{ id: 1 }]));
    const { status, body, headers } = await call({ method: 'GET' });

    expect(status).toBe(200);
    expect(body).toEqual([{ id: 1 }]);
    expect(headers).not.toHaveProperty('Access-Control-Allow-Origin');
    expect(dbFetch).toHaveBeenCalledTimes(1);
    expect(new URL(String(dbFetch.mock.calls[0][0])).pathname).toBe('/rest/v1/scores');
    expect(new Headers(dbFetch.mock.calls[0][1]!.headers).get('Accept-Profile')).toBe('hanbok_match');
    const params = new URL(String(dbFetch.mock.calls[0][0])).searchParams;
    expect(params.get('limit')).toBe('10');
    expect(params.get('order')).toBe('turns.asc,time_taken.asc,created_at.desc');
  });

  it('조회에 실패하면 500이고 오류 내용을 노출하지 않는다', async () => {
    dbFetch.mockImplementation(async () => json({ message: 'secret detail' }, 400));
    const { status, body } = await call({ method: 'GET' });
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toContain('secret detail');
  });
});

it('최소 턴은 모든 단계의 짝 수 합계와 같다', async () => {
  const { MIN_TURNS } = await import('../api/scores');
  expect(MIN_TURNS).toBe(STAGES.reduce((sum, stage) => sum + stage.pairs, 0));
  expect(readFileSync('supabase/create_hanbok_match.sql', 'utf8')).toContain(`turns BETWEEN ${MIN_TURNS} AND`);
});

it('지원하지 않는 메서드는 405', async () => {
  const { status, headers } = await call({ method: 'DELETE' });
  expect(status).toBe(405);
  expect(headers.Allow).toBe('GET, POST');
});
