// api/ 안에 두면 Vercel이 서버리스 함수로 배포하므로 tests/에 둔다
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type Handler = (req: VercelRequest, res: VercelResponse) => Promise<unknown>;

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
  await handler(req as VercelRequest, res as unknown as VercelResponse);
  return result;
};

const valid = { player_name: '한복이', difficulty: 'easy', turns: 6, time_taken: 10 };
const post = (body: unknown) => call({ method: 'POST', body });

describe('POST /api/scores', () => {
  it.each([
    ['Easy 최소 턴', valid],
    ['Normal 최소 턴', { ...valid, difficulty: 'normal', turns: 8 }],
    ['12자 닉네임', { ...valid, player_name: '가'.repeat(12) }],
  ])('정상 점수를 저장한다: %s', async (_, body) => {
    dbFetch.mockImplementation(async () => json({ id: 1, ...body }, 201));
    expect((await post(body)).status).toBe(201);
    expect(JSON.parse(dbFetch.mock.calls[0][1]!.body as string)).toEqual(body);
  });

  it('닉네임 앞뒤 공백과 정해지지 않은 필드는 저장하지 않는다', async () => {
    dbFetch.mockImplementation(async () => json({ id: 1 }, 201));
    await post({ ...valid, player_name: '  한복이 ', id: 999, created_at: '2000-01-01' });
    expect(JSON.parse(dbFetch.mock.calls[0][1]!.body as string)).toEqual(valid);
  });

  it.each([
    ['본문 없음', undefined],
    ['문자열 본문', 'hello'],
    ['빈 닉네임', { ...valid, player_name: '   ' }],
    ['13자 닉네임', { ...valid, player_name: '가'.repeat(13) }],
    ['문자열이 아닌 닉네임', { ...valid, player_name: { a: 1 } }],
    ['없는 난이도', { ...valid, difficulty: 'hard' }],
    ['객체 기본 속성 이름의 난이도', { ...valid, difficulty: 'toString' }],
    ['Easy 최소 턴 미만', { ...valid, turns: 5 }],
    ['Normal 최소 턴 미만', { ...valid, difficulty: 'normal', turns: 7 }],
    ['음수 턴', { ...valid, turns: -1 }],
    ['소수 턴', { ...valid, turns: 6.5 }],
    ['문자열 턴', { ...valid, turns: '6' }],
    ['너무 큰 턴', { ...valid, turns: 10000 }],
    ['음수 시간', { ...valid, time_taken: -1 }],
    ['시간 누락', { ...valid, time_taken: undefined }],
    ['24시간 초과', { ...valid, time_taken: 86401 }],
  ])('잘못된 점수는 400이고 DB에 요청하지 않는다: %s', async (_, body) => {
    expect((await post(body)).status).toBe(400);
    expect(dbFetch).not.toHaveBeenCalled();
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
  it('난이도별로 상위 10건씩 조회해 합친다', async () => {
    dbFetch.mockImplementation(async (url) => {
      const difficulty = new URL(String(url)).searchParams.get('difficulty')!.replace('eq.', '');
      return json([{ id: difficulty, difficulty }]);
    });
    const { status, body, headers } = await call({ method: 'GET' });

    expect(status).toBe(200);
    expect(body.map((row: { id: string }) => row.id)).toEqual(['easy', 'normal']);
    expect(headers).not.toHaveProperty('Access-Control-Allow-Origin');
    for (const [url] of dbFetch.mock.calls) {
      const params = new URL(String(url)).searchParams;
      expect(params.get('limit')).toBe('10');
      expect(params.get('order')).toBe('turns.asc,time_taken.asc,created_at.desc');
    }
  });

  it('한쪽 조회라도 실패하면 500', async () => {
    dbFetch.mockImplementation(async (url) =>
      String(url).includes('eq.easy') ? json([]) : json({ message: 'secret detail' }, 400));
    const { status, body } = await call({ method: 'GET' });
    expect(status).toBe(500);
    expect(JSON.stringify(body)).not.toContain('secret detail');
  });
});

it('지원하지 않는 메서드는 405', async () => {
  const { status, headers } = await call({ method: 'DELETE' });
  expect(status).toBe(405);
  expect(headers.Allow).toBe('GET, POST');
});
