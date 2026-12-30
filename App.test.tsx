// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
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

const openMismatch = () => {
  const cards = cardImages();
  const other = cards.find((card) => card.src !== cards[0].src)!;
  fireEvent.click(cards[0]);
  fireEvent.click(other);
};

describe('턴 수', () => {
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

  it('틀린 짝은 1턴으로 세고 다시 뒤집는다', async () => {
    await startEasyGame();
    openMismatch();
    expect(turns()).toBe('0');
    await advance(500);
    expect(turns()).toBe('1');
  });

  it('틀린 카드가 뒤집히기 전에 재시작하면 0턴부터 시작한다', async () => {
    await startEasyGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Restart'));
    await finishPreview();
    expect(turns()).toBe('0');
  });

  it('틀린 카드가 뒤집히기 전에 메뉴로 나가 새로 시작해도 0턴부터 시작한다', async () => {
    await startEasyGame();
    openMismatch();
    fireEvent.click(screen.getByTitle('Back to Menu'));
    await startEasyGame();
    expect(turns()).toBe('0');
  });
});
