import React, { useState, useEffect, useRef } from 'react';
import Card from './components/Card';
import Norigae from './components/Norigae';
import Modal from './components/Modal';
import StartScreen from './components/StartScreen';
import Leaderboard from './components/Leaderboard';
import ConfirmDialog from './components/ConfirmDialog';
import Logo from './components/Logo';
import EnvBadge from './components/EnvBadge';
import { CardType, LeaderboardEntry, LoadStatus, SaveStatus } from './types';
import { HANBOK_IMAGES, imageName } from './constants';
import { STAGES } from './stages';
import { preloadImages } from './lib/preloadImages';
import { createPlayId, fetchScores, postScore } from './lib/scores';

// 틀린 카드를 다시 뒤집기까지의 시간 (뒤집기 0.3초 + 흔들림 0.3초 + 여유)
const MISMATCH_DELAY_MS = 800;
// 마지막 짝이 뒤집힌 것을 보여준 뒤 결과 창을 열기까지의 시간
const RESULT_DELAY_MS = 800;
// 이전 easy·normal 기록과 섞이지 않게 별도 키 사용
const LEADERBOARD_KEY = 'hanbok-leaderboard-stages';

// 저장소를 쓸 수 없거나 내용이 깨져도 게임은 계속되어야 한다
const readCachedLeaderboard = (): LeaderboardEntry[] => {
  try {
    const cached = JSON.parse(localStorage.getItem(LEADERBOARD_KEY) ?? '[]');
    return Array.isArray(cached) ? cached : [];
  } catch {
    return [];
  }
};

const cacheLeaderboard = (entries: LeaderboardEntry[]) => {
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries));
  } catch {
    // 다음에 서버에서 다시 받으면 된다
  }
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'playing'>('menu');
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [playerName, setPlayerName] = useState<string>('');

  const [cards, setCards] = useState<CardType[]>([]);
  const [turns, setTurns] = useState<number>(0);
  const [time, setTime] = useState<number>(0);

  const [choiceOne, setChoiceOne] = useState<CardType | null>(null);
  const [choiceTwo, setChoiceTwo] = useState<CardType | null>(null);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [showResult, setShowResult] = useState<boolean>(false);

  // 키보드로 고른 카드의 순서와, 화면 읽기 프로그램에 알려줄 내용
  const [focusedCard, setFocusedCard] = useState<number>(0);
  const [announcement, setAnnouncement] = useState<string>('');
  const boardRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);

  // 이미지 로딩 단계 — 모든 카드 이미지가 준비될 때까지 뒷면 유지
  const [isLoadingImages, setIsLoadingImages] = useState<boolean>(false);
  const loadIdRef = useRef<number>(0); // 재시작·메뉴 이동 시 이전 로딩 결과 무시

  // Preview Phase (카드 공개 카운트다운)
  const [isPreviewing, setIsPreviewing] = useState<boolean>(false);
  const [previewCountdown, setPreviewCountdown] = useState<number>(10);

  // 진행 중 재시작·나가기 확인
  const [pendingAction, setPendingAction] = useState<'restart' | 'menu' | null>(null);

  // Leaderboard State
  const [leaderboardOpen, setLeaderboardOpen] = useState<boolean>(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);

  const [leaderboardStatus, setLeaderboardStatus] = useState<LoadStatus>('loading');
  const leaderboardLoadIdRef = useRef<number>(0); // 늦게 도착한 이전 응답 무시

  // 마지막 단계를 깬 뒤의 점수 저장 상태
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saving');
  const saveIdRef = useRef<number>(0); // 새 게임을 시작한 뒤 도착한 이전 결과 무시

  const playIdRef = useRef<string>('');

  const loadLeaderboard = async () => {
    const loadId = ++leaderboardLoadIdRef.current;
    setLeaderboardStatus('loading');
    try {
      const entries = await fetchScores();
      if (leaderboardLoadIdRef.current !== loadId) return;
      setLeaderboardEntries(entries);
      setLeaderboardStatus('ready');
      cacheLeaderboard(entries);
    } catch (e) {
      if (leaderboardLoadIdRef.current !== loadId) return;
      console.warn('순위표 로드 실패:', e);
      setLeaderboardEntries(prev => (prev.length > 0 ? prev : readCachedLeaderboard()));
      setLeaderboardStatus('error');
    }
  };

  const openLeaderboard = () => {
    setLeaderboardOpen(true);
    loadLeaderboard();
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  // 메뉴에 있는 동안 전체 이미지를 미리 받아둠
  useEffect(() => {
    preloadImages(HANBOK_IMAGES);
  }, []);

  const stage = STAGES[stageIndex];
  const isLastStage = stageIndex === STAGES.length - 1;
  const isCleared = cards.length > 0 && cards.every(card => card.matched);

  // Timer Logic — 이미지 로딩·preview·확인 창 표시 중과 단계를 깬 뒤에는 멈춤
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (gameState === 'playing' && !isCleared && !isLoadingImages && !isPreviewing && !pendingAction) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, isCleared, isLoadingImages, isPreviewing, pendingAction]);

  // Preview 카운트다운
  useEffect(() => {
    if (!isPreviewing) return;
    if (previewCountdown === 0) {
      setIsPreviewing(false);
      return;
    }
    const t = setTimeout(() => setPreviewCountdown(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [isPreviewing, previewCountdown]);

  const startGame = (name: string) => {
    setPlayerName(name);
    setGameState('playing');
    startRun();
  };

  // 1단계부터 새로 시작. 턴과 시간은 여기서만 초기화하고 단계 사이에는 누적한다
  const startRun = () => {
    saveIdRef.current++;
    playIdRef.current = createPlayId();
    setTurns(0);
    setTime(0);
    startStage(0);
  };

  const startStage = (index: number) => {
    // 전체 그림에서 이 단계에 쓸 만큼 무작위로 고름
    const selection = [...HANBOK_IMAGES].sort(() => Math.random() - 0.5).slice(0, STAGES[index].pairs);

    const shuffledCards = [...selection, ...selection]
      .sort(() => Math.random() - 0.5)
      .map((src, index) => ({
        id: Math.random(),
        imageId: selection.indexOf(src),
        src,
        matched: false
      }));

    setChoiceOne(null);
    setChoiceTwo(null);
    setStageIndex(index);
    setCards(shuffledCards);
    setShowResult(false);
    setDisabled(false);
    setFocusedCard(0);
    setAnnouncement('');

    // 이미지가 모두 준비된 뒤 한 번에 공개하고 preview 시작 (재시작 포함)
    const loadId = ++loadIdRef.current;
    setIsPreviewing(false);
    setIsLoadingImages(true);
    preloadImages(selection).then(() => {
      if (loadIdRef.current !== loadId) return;
      setIsLoadingImages(false);
      setIsPreviewing(true);
      setPreviewCountdown(STAGES[index].previewSeconds);
    });
  };

  const handleChoice = (card: CardType) => {
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);

    const name = imageName(card.src);
    if (!choiceOne) setAnnouncement(`Card ${cards.indexOf(card) + 1}, ${name}`);
    else if (choiceOne.src !== card.src) setAnnouncement(`${name}. No match with ${imageName(choiceOne.src)}`);
    else setAnnouncement(`${name} pair found. ${totalPairs - matchedPairs - 1} pairs left`);
  };

  const focusCard = (index: number) =>
    boardRef.current?.querySelectorAll<HTMLElement>('[role="button"]')[index]?.focus({ preventScroll: true });

  // 방향키로 카드 사이를 이동. 3×3의 빈 가운데 칸은 건너뛴다
  const handleBoardKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -stage.columns, ArrowDown: stage.columns }[e.key];
    if (!step) return;
    e.preventDefault();

    const cells: (number | null)[] = cards.map((_, index) => index);
    if (hasEmptyCenter) cells.splice(4, 0, null);
    const isHorizontal = Math.abs(step) === 1;
    const start = cells.indexOf(focusedCard);
    const row = Math.floor(start / stage.columns);
    let next = start + step;
    if (cells[next] === null) next += step;
    if (cells[next] === undefined || (isHorizontal && Math.floor(next / stage.columns) !== row)) return;
    focusCard(cells[next]!);
  };

  // 누른 버튼이 사라져 포커스를 잃었을 때만 다음에 쓸 곳으로 옮긴다
  useEffect(() => {
    if (gameState !== 'playing' || isLoadingImages || document.activeElement !== document.body) return;
    if (isPreviewing) skipRef.current?.focus({ preventScroll: true });
    else focusCard(focusedCard);
  }, [gameState, isLoadingImages, isPreviewing]);

  const backToMenu = () => {
    loadIdRef.current++;
    setIsLoadingImages(false);
    setIsPreviewing(false);
    setGameState('menu');
    setChoiceOne(null);
    setChoiceTwo(null);
    setShowResult(false);
    setLeaderboardOpen(false);
  };

  // 카드를 한 장이라도 뒤집었거나 2단계 이상일 때만 확인
  const hasProgress = stageIndex > 0 || turns > 0 || choiceOne !== null;

  const runAction = (action: 'restart' | 'menu') => {
    setPendingAction(null);
    if (action === 'restart') startRun();
    else backToMenu();
  };

  const requestAction = (action: 'restart' | 'menu') => {
    if (hasProgress && !(isCleared && isLastStage)) setPendingAction(action);
    else runAction(action);
  };

  const saveScore = async () => {
    const saveId = ++saveIdRef.current;
    setSaveStatus('saving');
    const failure = await postScore(playIdRef.current, playerName, turns, time);
    if (!failure) loadLeaderboard();
    if (saveIdRef.current === saveId) setSaveStatus(failure ?? 'saved');
  };

  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);
      if (choiceOne.src === choiceTwo.src) {
        setCards(prevCards => {
          return prevCards.map(card => {
            if (card.src === choiceOne.src) {
              return { ...card, matched: true };
            }
            return card;
          });
        });
        resetTurn();
      } else {
        // 재시작·메뉴 이동으로 선택이 초기화되면 타이머도 취소
        const timer = setTimeout(() => resetTurn(), MISMATCH_DELAY_MS);
        return () => clearTimeout(timer);
      }
    }
  }, [choiceOne, choiceTwo]);

  useEffect(() => {
    if (!isCleared) return;
    if (isLastStage) saveScore();
    const timer = setTimeout(() => setShowResult(true), RESULT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isCleared]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prevTurns => prevTurns + 1);
    setDisabled(false);
  };

  const isMismatch = choiceOne !== null && choiceTwo !== null && choiceOne.src !== choiceTwo.src;
  const totalPairs = cards.length / 2;
  const hasEmptyCenter = cards.length === 8; // 3×3에 8장을 놓는 2단계
  const matchedPairs = cards.filter(card => card.matched).length / 2;

  return (
    // Used h-dvh for better mobile browser support (address bar handling)
    <div className="h-dvh flex flex-col items-center py-1 px-3 md:px-8 font-serif text-k-text overflow-hidden relative bg-gradient-to-br from-[#F8F5F2] to-[#eeeae6]">

      {/* Background Decorative elements - Positioned for wider layout */}
      <div className="background-tint absolute inset-0 pointer-events-none"></div>

      {gameState === 'menu' ? (
        <div className="self-stretch -mx-3 px-3 md:-mx-8 md:px-8 flex-1 min-h-0 flex overflow-y-auto">
          <StartScreen
            onStart={startGame}
            onShowLeaderboard={openLeaderboard}
          />
        </div>
      ) : (
        // 현황판·안내 띠·카드 판의 크기와 위치는 단계와 진행 상태가 바뀌어도 같다. 크기는 index.css의 .game-area
        <div className="self-stretch -mx-3 px-3 md:-mx-8 md:px-8 flex-1 min-h-0 z-10 flex overflow-y-auto">
          <div className="game-area select-none m-auto py-1 flex flex-col short:flex-row short:items-center gap-2 md:gap-3">
            <div className="w-full short:flex-1 short:min-w-0 flex flex-col gap-2 md:gap-3">
              <header className="flex flex-col md:flex-row short:flex-col md:items-center short:items-stretch justify-between gap-1 md:gap-4 short:gap-1 bg-white/60 border border-stone-200/70 rounded-2xl md:rounded-3xl shadow-sm p-2 md:p-3 short:p-2">
                <div className="flex items-center justify-between md:justify-start short:justify-between gap-2 min-w-0">
                  <button
                    onClick={() => requestAction('menu')}
                    className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-full text-stone-600 hover:text-k-navy hover:bg-white active:bg-stone-200 transition-colors"
                    title="Back to Menu"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <div className="min-w-0 text-center md:text-left short:text-center md:order-last short:order-none">
                    <h1 className="text-k-navy">
                      <Logo className="h-[1.125rem] md:h-[1.375rem] short:h-[1.125rem] mx-auto md:mx-0 short:mx-auto" />
                    </h1>
                    <p className="text-[11px] md:text-xs font-sans text-stone-600 font-bold uppercase tracking-wide mt-0.5 truncate">
                      <span className="text-k-red-dark">Stage {stageIndex + 1}/{STAGES.length}</span> • {playerName}
                    </p>
                  </div>
                  <button
                    onClick={() => requestAction('restart')}
                    className="flex-shrink-0 w-11 h-11 flex items-center justify-center rounded-full text-k-navy hover:bg-white active:bg-stone-200 transition-colors"
                    title="Restart"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                  </button>
                </div>

                <dl className="grid grid-cols-3 md:w-64 short:w-auto flex-shrink-0 bg-white/70 rounded-xl py-1.5 divide-x divide-stone-200/70 text-center">
                  {[
                    { label: 'Turns', value: turns },
                    { label: 'Pairs', value: `${matchedPairs}/${totalPairs}` },
                    { label: 'Time', value: `${time}s` },
                  ].map(stat => (
                    <div key={stat.label}>
                      <dt className="text-stone-600 font-sans text-[11px] uppercase font-bold leading-none">{stat.label}</dt>
                      <dd className="text-lg font-bold text-k-navy tabular-nums leading-tight">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </header>

              {/* 안내 띠 — 미리보기가 끝나도 없애지 않아 카드 판이 밀리지 않는다 */}
              <div className={`min-h-12 flex items-center gap-3 rounded-2xl pl-4 pr-1.5 py-1 border transition-colors ${isPreviewing ? 'bg-k-red-dark border-k-red-dark text-white' : 'bg-white/60 border-stone-200/70 text-k-navy'}`}>
                <span role="status" className={`${isPreviewing ? 'flex-1' : ''} min-w-0 text-sm leading-tight font-sans font-bold`}>
                  {isLoadingImages ? 'Loading...' : isPreviewing ? 'Memorize!' : 'Find the pairs!'}
                </span>
                {isPreviewing ? (
                  <>
                    <span className="flex-shrink-0 leading-none text-xl font-black tabular-nums">{previewCountdown}s</span>
                    <button
                      ref={skipRef}
                      onClick={() => setIsPreviewing(false)}
                      className="flex-shrink-0 min-h-9 px-4 py-1 bg-white text-k-red-dark text-sm font-sans font-bold rounded-xl active:bg-stone-100 transition-colors"
                    >
                      Skip
                    </button>
                  </>
                ) : (
                  <>
                    {/* Skip 버튼과 같은 높이를 차지해, 미리보기가 끝나도 카드 판이 움직이지 않는다 */}
                    <span aria-hidden="true" className="invisible w-0 -ml-3 py-1 text-sm font-sans">&nbsp;</span>
                    <div className="flex-1 min-w-[25%] h-1.5 mr-2.5 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-k-blue rounded-full transition-all duration-300"
                        style={{ width: `${totalPairs ? (matchedPairs / totalPairs) * 100 : 0}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
            </div>

            <div
              ref={boardRef}
              role="group"
              aria-label="Cards. Use the arrow keys to move."
              onKeyDown={handleBoardKeyDown}
              style={{
                '--columns': stage.columns,
                // 그림이 정사각형이라 더 길게 늘리면 좌우가 잘려 얼굴이 꽉 차 보인다
                '--card-ratio': cards.length / stage.columns > stage.columns - 1 ? '1' : '5 / 6',
              } as React.CSSProperties}
              className="card-board flex-shrink-0 mx-auto short:mx-0 bg-white/60 border border-stone-200/70 rounded-2xl md:rounded-3xl shadow-soft"
            >
              {/* 3×3에서 카드가 놓이지 않는 가운데 칸 */}
              {hasEmptyCenter && (
                <div aria-hidden="true" className="col-start-2 row-start-2 flex items-center justify-center opacity-50">
                  <Norigae />
                </div>
              )}
              {cards.map((card, index) => (
                <Card
                  key={card.id}
                  position={index + 1}
                  tabbable={index === focusedCard}
                  onFocus={() => setFocusedCard(index)}
                  card={card}
                  handleChoice={handleChoice}
                  flipped={card === choiceOne || card === choiceTwo || card.matched || isPreviewing}
                  disabled={disabled || isLoadingImages || isPreviewing}
                  backColor={stageIndex % 2 === 0 ? 'blue' : 'red'}
                  mismatched={isMismatch && (card === choiceOne || card === choiceTwo)}
                />
              ))}
            </div>
          </div>
          <p aria-live="polite" className="sr-only">{announcement}</p>
        </div>
      )}

      {showResult && !pendingAction && (
        <Modal
          stage={stageIndex + 1}
          stageCount={STAGES.length}
          turns={turns}
          time={time}
          saveStatus={saveStatus}
          onRetrySave={saveScore}
          onNextStage={() => startStage(stageIndex + 1)}
          onRestart={startRun}
          onToMenu={backToMenu}
          onShowLeaderboard={openLeaderboard}
        />
      )}

      {pendingAction && (
        <ConfirmDialog
          title={pendingAction === 'restart' ? 'Restart game?' : 'Leave game?'}
          message={pendingAction === 'restart' ? 'You will start again from Stage 1.' : 'Your current progress will be lost.'}
          confirmLabel={pendingAction === 'restart' ? 'Restart' : 'Leave'}
          onConfirm={() => runAction(pendingAction)}
          onCancel={() => setPendingAction(null)}
        />
      )}

      {leaderboardOpen && (
        <Leaderboard
          onClose={() => setLeaderboardOpen(false)}
          entries={leaderboardEntries}
          status={leaderboardStatus}
          onRetry={loadLeaderboard}
        />
      )}

      <EnvBadge />
    </div>
  );
};

export default App;