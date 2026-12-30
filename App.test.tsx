// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./lib/preloadImages', () => ({ preloadImages: () => Promise.resolve() }));

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));

// 미리보기 10초를 1초씩 진행
const finishPreview = async () => {
  for (let i = 0; i < 11; i++) await advance(1000);
};

const startEasyGame = async () => {
  fireEvent.click(screen.getByText('Easy'));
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
    await startEasyGame();
    openMismatch();
    expect(turns()).toBe('0');
    await advance(700);
    expect(turns()).toBe('0');
    await advance(100);
    expect(turns()).toBe('1');
  });

  it('틀린 카드가 뒤집히기 전에 재시작하면 0턴부터 시작한다', async () => {
    await startEasyGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Restart'));
    fireEvent.click(dialogButton('Restart'));
    await finishPreview();
    expect(turns()).toBe('0');
  });

  it('틀린 카드가 뒤집히기 전에 메뉴로 나가 새로 시작해도 0턴부터 시작한다', async () => {
    await startEasyGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Back to Menu'));
    fireEvent.click(dialogButton('Leave'));
    await startEasyGame();
    expect(turns()).toBe('0');
  });
});

describe('미리보기 건너뛰기', () => {
  it('Skip을 누르면 바로 시작하고 시간은 0초부터 센다', async () => {
    fireEvent.click(screen.getByText('Easy'));
    await advance(1000);
    fireEvent.click(screen.getByText('Skip'));
    expect(time()).toBe('0s');
    await advance(1000);
    expect(time()).toBe('1s');
  });
});

describe('진행 중 재시작·나가기 확인', () => {
  it('카드를 뒤집기 전에는 묻지 않고 재시작한다', async () => {
    await startEasyGame();
    fireEvent.click(screen.getByTitle('Restart'));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await advance(0);
    expect(screen.getByText('Skip')).toBeTruthy();
  });

  it('취소하면 진행 상황이 유지되고, 확인 창이 떠 있는 동안 시간이 멈춘다', async () => {
    await startEasyGame();
    openMatch();
    const before = time();
    fireEvent.click(screen.getByTitle('Restart'));
    await advance(5000);
    expect(time()).toBe(before);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(pairs()).toBe('1/6');
    await advance(1000);
    expect(time()).not.toBe(before);
  });
});

it('맞춘 짝의 수를 표시한다', async () => {
  await startEasyGame();
  expect(pairs()).toBe('0/6');
  openMatch();
  expect(pairs()).toBe('1/6');
});
