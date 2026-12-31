// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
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
  fireEvent.click(screen.getByText(/^Next: Stage/));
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
    expect(screen.getByText('Skip')).toBeTruthy();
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
    screen.getByText('All Stages Clear!');
    await advance(5000);
    // 미리보기가 끝난 직후부터 단계마다 2초씩
    expect(savedScores()).toEqual([
      { player_name: '한복이', turns: 31, time_taken: 10 },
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
