// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { HANBOK_IMAGES } from './constants';
import { TEXT } from './lib/i18n';
import { STAGES } from './stages';

vi.mock('./lib/preloadImages', () => ({ preloadImages: () => Promise.resolve() }));

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

// 1단계 미리보기 3초를 1초씩 진행
const finishPreview = async () => {
  for (let i = 0; i < 4; i++) await advance(1000);
};

const nicknameInput = () => screen.getByLabelText('Nickname') as HTMLInputElement;

const enterNickname = (name: string) => fireEvent.change(nicknameInput(), { target: { value: name } });

const startNewGame = async () => {
  enterNickname('한복이');
  fireEvent.click(screen.getByText('Start'));
  await finishPreview();
};

const cardImages = () => screen.getAllByAltText('card front') as HTMLImageElement[];
const turns = () => screen.getByText('Turns').nextElementSibling?.textContent;

const time = () => screen.getByText('Time').nextElementSibling?.textContent;
const pairs = () => screen.getByText('Pairs').nextElementSibling?.textContent;
const dialogButton = (name: string) => within(screen.getByRole('alertdialog')).getByText(name);

const openMatch = () => {
  const cards = cardImages();
  const same = cards.find((card, i) => i > 0 && card.src === cards[0].src)!;
  fireEvent.click(cards[0]);
  fireEvent.click(same);
};

// 현재 단계의 남은 짝을 모두 맞춘 뒤 결과 창이 열릴 때까지 진행
const clearStage = async () => {
  const cards = cardImages();
  for (const src of new Set(cards.map((card) => card.src))) {
    cards.filter((card) => card.src === src).forEach((card) => fireEvent.click(card));
  }
  await advance(800);
};

const goToNextStage = async () => {
  fireEvent.click(screen.getByText('Next Stage'));
  await advance(0);
  fireEvent.click(screen.getByText('Skip'));
};

const savedScores = () =>
  vi.mocked(fetch).mock.calls
    .filter(([, init]) => init?.method === 'POST')
    .map(([, init]) => JSON.parse(init!.body as string));

const openMismatch = () => {
  const cards = cardImages();
  const other = cards.find((card) => card.src !== cards[0].src)!;
  fireEvent.click(cards[0]);
  fireEvent.click(other);
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('fetch', vi.fn(async () => new Response('[]')));
  localStorage.setItem('hanbok-lang', 'en'); // 문구를 찾는 기준. 한국어는 '언어'에서 따로 확인
  render(<App />);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('턴 수', () => {
  it('틀린 짝은 1턴으로 세고 다시 뒤집는다', async () => {
    await startNewGame();
    openMismatch();
    expect(turns()).toBe('0');
    await advance(700);
    expect(turns()).toBe('0');
    await advance(100);
    expect(turns()).toBe('1');
  });

  it('틀린 카드가 뒤집히기 전에 재시작하면 0턴부터 시작한다', async () => {
    await startNewGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Restart'));
    fireEvent.click(dialogButton('Restart'));
    await finishPreview();
    expect(turns()).toBe('0');
  });

  it('틀린 카드가 뒤집히기 전에 메뉴로 나가 새로 시작해도 0턴부터 시작한다', async () => {
    await startNewGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Back to Menu'));
    fireEvent.click(dialogButton('Leave'));
    await startNewGame();
    expect(turns()).toBe('0');
  });
});

describe('미리보기 건너뛰기', () => {
  it('Skip을 누르면 바로 시작하고 시간은 0초부터 센다', async () => {
    enterNickname('한복이');
    fireEvent.click(screen.getByText('Start'));
    await advance(1000);
    fireEvent.click(screen.getByText('Skip'));
    expect(time()).toBe('0s');
    await advance(1000);
    expect(time()).toBe('1s');
  });
});

describe('진행 중 재시작·나가기 확인', () => {
  it('카드를 뒤집기 전에는 묻지 않고 재시작한다', async () => {
    await startNewGame();
    fireEvent.click(screen.getByTitle('Restart'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await advance(0);
    screen.getByRole('button', { name: 'Skip' }); // 숨어 있으면 찾지 못한다
  });

  it('취소하면 진행 상황이 유지되고, 확인 창이 떠 있는 동안 시간이 멈춘다', async () => {
    await startNewGame();
    openMatch();
    const before = time();
    fireEvent.click(screen.getByTitle('Restart'));
    await advance(5000);
    expect(time()).toBe(before);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(pairs()).toBe('1/3');
    await advance(1000);
    expect(time()).not.toBe(before);
  });
});

it('맞춘 짝의 수를 표시한다', async () => {
  await startNewGame();
  expect(pairs()).toBe('0/3');
  openMatch();
  expect(pairs()).toBe('1/3');
});

describe('단계별 진행', () => {
  it('5단계를 모두 깨면 누적 턴과 시간을 한 번만 저장한다', async () => {
    await startNewGame();
    for (const [i, stage] of STAGES.entries()) {
      expect(screen.getByText(`Stage ${i + 1}/5`)).toBeTruthy();
      expect(cardImages()).toHaveLength(stage.pairs * 2);
      expect(savedScores()).toEqual([]);
      await advance(2000);
      await clearStage();
      if (i < STAGES.length - 1) {
        screen.getByText(`Stage ${i + 1} Clear!`);
        await goToNextStage();
      }
    }
    screen.getByText('All Clear!');
    await advance(5000);
    // 미리보기가 끝난 직후부터 단계마다 2초씩
    expect(savedScores()).toEqual([
      { player_name: '한복이', turns: 31, time_taken: 10, play_id: expect.any(String) },
    ]);
  });

  it('틀린 턴도 다음 단계로 누적된다', async () => {
    await startNewGame();
    openMismatch();
    await advance(800);
    await clearStage();
    await goToNextStage();
    expect(turns()).toBe('4');
    expect(pairs()).toBe('0/4');
  });

  it('단계를 깬 뒤 다음 단계를 시작하기 전에는 시간이 멈춘다', async () => {
    await startNewGame();
    await clearStage();
    const before = time();
    await advance(10000);
    expect(time()).toBe(before);
  });

  it('2단계에서 재시작하면 확인 후 1단계부터 다시 시작한다', async () => {
    await startNewGame();
    await clearStage();
    await goToNextStage();
    fireEvent.click(screen.getByTitle('Restart'));
    fireEvent.click(dialogButton('Restart'));
    await finishPreview();
    expect(screen.getByText('Stage 1/5')).toBeTruthy();
    expect(turns()).toBe('0');
    expect(pairs()).toBe('0/3');
  });
});

describe('닉네임', () => {
  it.each(['', '   '])('비어 있으면(%j) 시작하지 않고 안내한다', (name) => {
    enterNickname(name);
    fireEvent.click(screen.getByText('Start'));
    expect(screen.getByRole('alert').textContent).toBe('Please enter a nickname');
    expect(document.activeElement).toBe(nicknameInput());
    expect(screen.queryByText('Stage 1/5')).toBeNull();

    enterNickname('한');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('앞뒤 공백을 빼고 저장해 다음 방문 때 채운다', () => {
    enterNickname('  한복이 ');
    fireEvent.click(screen.getByText('Start'));
    cleanup();
    render(<App />);
    expect(nicknameInput().value).toBe('한복이');
  });
});

describe('점수 저장 안내', () => {
  type Reply = () => Promise<Response>;
  const saved: Reply = async () => new Response('{}', { status: 201 });
  const replyToSave = (reply: Reply) =>
    vi.mocked(fetch).mockImplementation(async (_, init) => (init?.method === 'POST' ? reply() : new Response('[]')));
  const clearAllStages = async () => {
    await startNewGame();
    for (let i = 0; i < STAGES.length; i++) {
      await clearStage();
      if (i < STAGES.length - 1) await goToNextStage();
    }
  };

  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('저장하는 동안과 저장된 뒤를 구분해 보여준다', async () => {
    let finish!: (response: Response) => void;
    replyToSave(() => new Promise((resolve) => { finish = resolve; }));
    await clearAllStages();
    screen.getByText('Saving...');
    finish(await saved());
    await advance(0);
    screen.getByText('✓ Saved');
  });

  it.each<[string, Reply]>([
    ['Score not saved', async () => new Response('{}', { status: 500 })],
    ['No response', async () => { throw new TypeError('Failed to fetch'); }],
  ])('%s: 다시 시도하면 같은 점수를 저장한다', async (title, fail) => {
    replyToSave(fail);
    await clearAllStages();
    screen.getByText(title);
    replyToSave(saved);
    fireEvent.click(screen.getByText('Try Again'));
    await advance(0);
    screen.getByText('✓ Saved');
    expect(savedScores()).toHaveLength(2);
    expect(savedScores()[1]).toEqual(savedScores()[0]);
    expect(savedScores()[0].play_id).toMatch(/^[0-9a-f]{32}$/);
  });

  it('새 게임은 다른 번호로 저장한다', async () => {
    replyToSave(saved);
    await clearAllStages();
    fireEvent.click(screen.getByText('Play Again'));
    await advance(0);
    fireEvent.click(screen.getByText('Skip'));
    for (let i = 0; i < STAGES.length; i++) {
      await clearStage();
      if (i < STAGES.length - 1) await goToNextStage();
    }
    const [first, second] = savedScores();
    expect(second.play_id).toMatch(/^[0-9a-f]{32}$/);
    expect(second.play_id).not.toBe(first.play_id);
  });

  it('15초 동안 응답이 없으면 안내한다', async () => {
    vi.mocked(fetch).mockImplementation((_, init) => new Promise((_, reject) => {
      init!.signal!.addEventListener('abort', () => reject(new Error('aborted')));
    }));
    await clearAllStages();
    await advance(15000);
    screen.getByText('No response');
  });

  it('오프라인이면 보내지 않고 안내한다', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    await clearAllStages();
    screen.getByText('You are offline');
    expect(savedScores()).toEqual([]);
  });

  it('거절된 점수는 다시 시도할 수 없다', async () => {
    replyToSave(async () => new Response('{}', { status: 400 }));
    await clearAllStages();
    screen.getByText('Score not accepted');
    expect(screen.queryByText('Try Again')).toBeNull();
  });
});

describe('순위표 안내', () => {
  const row = { id: 1, player_name: '달님', turns: 40, time_taken: 59, created_at: '2026-01-01T00:00:00Z' };
  const open = async () => {
    fireEvent.click(screen.getByText(/^Hall of Fame$/));
    await advance(0);
  };

  beforeEach(async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await advance(0);
    localStorage.clear();
    localStorage.setItem('hanbok-lang', 'en');
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('불러오는 중, 실패, 기록 없음을 구분한다', async () => {
    let fail!: (e: Error) => void;
    vi.mocked(fetch).mockImplementation(() => new Promise((_, reject) => { fail = reject; }));
    await open();
    screen.getByText('Loading records...');
    fail(new Error('offline'));
    await advance(0);
    screen.getByText("Couldn't load the latest records");
    expect(screen.queryByText('No records yet.')).toBeNull();

    vi.mocked(fetch).mockImplementation(async () => new Response('[]'));
    fireEvent.click(screen.getByText('Try Again'));
    await advance(0);
    screen.getByText('No records yet.');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('갱신에 실패하면 마지막으로 본 기록을 안내와 함께 보여준다', async () => {
    vi.mocked(fetch).mockImplementation(async () => new Response(JSON.stringify([row])));
    await open();
    screen.getByText('달님');
    vi.mocked(fetch).mockImplementation(async () => new Response('{}', { status: 500 }));
    cleanup();
    render(<App />);
    await open();
    screen.getByText('달님');
    screen.getByText('Showing the last records seen on this device.');
  });
});

describe('키보드와 화면 읽기 프로그램', () => {
  const cardButtons = () => within(screen.getByRole('group')).getAllByRole('button');
  const label = (element: Element | null) => element?.getAttribute('aria-label');
  const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });

  it('방향키로 카드를 옮겨 다니고 Enter로 뒤집는다', async () => {
    await startNewGame();
    expect(document.activeElement).toBe(cardButtons()[0]);
    press('ArrowLeft');
    expect(document.activeElement).toBe(cardButtons()[0]);
    press('ArrowRight');
    press('ArrowDown');
    expect(document.activeElement).toBe(cardButtons()[4]);
    expect(cardButtons().filter((card) => card.tabIndex === 0)).toEqual([cardButtons()[4]]);

    expect(label(document.activeElement)).toBe('Card 5, face down');
    press('Enter');
    expect(label(document.activeElement)).toMatch(/^Card 5, (?!face down)/);
  });

  it('2단계에서는 비어 있는 가운데 칸을 건너뛴다', async () => {
    await startNewGame();
    await clearStage();
    await goToNextStage();
    act(() => cardButtons()[1].focus());
    press('ArrowDown');
    expect(document.activeElement).toBe(cardButtons()[6]);
    act(() => cardButtons()[3].focus());
    press('ArrowRight');
    expect(document.activeElement).toBe(cardButtons()[4]);
  });

  it('짝을 맞추면 남은 수를 알려준다', async () => {
    await startNewGame();
    openMatch();
    screen.getByText(/pair found\. 2 pairs left$/);
    expect(cardButtons().filter((card) => label(card)!.endsWith(', matched'))).toHaveLength(2);
  });

  it('순위표는 Esc로 닫히고 누르던 버튼으로 돌아간다', async () => {
    const button = screen.getByRole('button', { name: /^Hall of Fame$/ });
    button.focus();
    fireEvent.click(button);
    await advance(0);
    const dialog = screen.getByRole('dialog');
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(button);
  });
});

describe('언어', () => {
  const open = () => {
    cleanup();
    render(<App />);
  };

  it('처음에는 한국어로 시작하고 게임 화면까지 한국어로 나온다', async () => {
    localStorage.clear();
    open();
    expect(document.documentElement.lang).toBe('ko');
    expect(screen.getByRole('button', { name: '한국어' }).getAttribute('aria-pressed')).toBe('true');
    fireEvent.change(screen.getByLabelText('닉네임'), { target: { value: '한복이' } });
    fireEvent.click(screen.getByText('시작'));
    await advance(0);
    expect(screen.getByRole('status').textContent).toBe('카드를 기억하세요');
    fireEvent.click(screen.getByText('건너뛰기'));
    screen.getByText('1/5단계');
    await clearStage();
    screen.getByText('1단계 완료!');
    screen.getByText('다음 단계');
  });

  it('고른 언어로 바로 바뀌고 입력한 닉네임과 선택을 유지한다', () => {
    localStorage.clear();
    open();
    fireEvent.change(screen.getByLabelText('닉네임'), { target: { value: '달님' } });
    fireEvent.click(screen.getByText('English'));
    expect(nicknameInput().value).toBe('달님');
    expect(document.documentElement.lang).toBe('en');
    open();
    screen.getByText('Start');
  });
});

it.each(Object.entries(TEXT))('%s: 모든 카드 그림에 이름이 있다', (_, text) => {
  expect(new Set(text.imageNames).size).toBe(HANBOK_IMAGES.length);
});
