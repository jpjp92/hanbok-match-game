import React, { useState, useEffect, useRef } from 'react';
import Card from './components/Card';
import Modal from './components/Modal';
import StartScreen from './components/StartScreen';
import Leaderboard from './components/Leaderboard';
import ConfirmDialog from './components/ConfirmDialog';
import EnvBadge from './components/EnvBadge';
import { CardType, Difficulty, LeaderboardEntry } from './types';
import { HANBOK_IMAGES } from './constants';
import { preloadImages } from './lib/preloadImages';

// 틀린 카드를 다시 뒤집기까지의 시간 (뒤집기 0.3초 + 흔들림 0.3초 + 여유)
const MISMATCH_DELAY_MS = 800;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<'menu' | 'playing'>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [playerName, setPlayerName] = useState<string>('');

  const [cards, setCards] = useState<CardType[]>([]);
  const [turns, setTurns] = useState<number>(0);
  const [time, setTime] = useState<number>(0);

  const [choiceOne, setChoiceOne] = useState<CardType | null>(null);
  const [choiceTwo, setChoiceTwo] = useState<CardType | null>(null);
  const [disabled, setDisabled] = useState<boolean>(false);
  const [isWon, setIsWon] = useState<boolean>(false);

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

  // Load leaderboard from /api/scores on mount (localStorage as fallback)
  useEffect(() => {
    const loadScores = async () => {
      try {
        const response = await fetch('/api/scores');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data: any[] = await response.json();

        if (data && data.length > 0) {
          const entries: LeaderboardEntry[] = data.map(row => ({
            id: row.id.toString(),
            name: row.player_name,
            difficulty: row.difficulty as Difficulty,
            turns: row.turns,
            time: row.time_taken,
            timestamp: new Date(row.created_at).getTime()
          }));
          setLeaderboardEntries(entries);
          localStorage.setItem('hanbok-leaderboard', JSON.stringify(entries));
          return;
        }
      } catch (e) {
        console.warn('/api/scores 로드 실패, localStorage 폴백:', e);
      }

      // API 실패 시 localStorage 폴백
      const saved = localStorage.getItem('hanbok-leaderboard');
      if (saved) {
        try {
          setLeaderboardEntries(JSON.parse(saved));
        } catch (e) {
          console.error('Failed to parse leaderboard', e);
        }
      }
    };

    loadScores();
  }, []);

  // 메뉴에 있는 동안 전체 이미지를 미리 받아둠
  useEffect(() => {
    preloadImages(HANBOK_IMAGES);
  }, []);

  // Timer Logic — 이미지 로딩·preview·확인 창 표시 중에는 멈춤
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (gameState === 'playing' && !isWon && !isLoadingImages && !isPreviewing && !pendingAction) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameState, isWon, isLoadingImages, isPreviewing, pendingAction]);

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

  const startGame = (selectedDifficulty: Difficulty, name: string) => {
    setDifficulty(selectedDifficulty);
    setPlayerName(name);
    setGameState('playing');
    shuffleCards(selectedDifficulty);
  };

  const shuffleCards = (diff: Difficulty = difficulty) => {
    const cardCount = diff === 'easy' ? 6 : 8; // Easy: 12 cards, Normal: 16 cards

    // Randomly select 'cardCount' images from the full pool of 15 images
    // This ensures all animals get a chance to appear in different games
    const shuffledSource = [...HANBOK_IMAGES].sort(() => Math.random() - 0.5);
    const selection = shuffledSource.slice(0, cardCount);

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
    setCards(shuffledCards);
    setTurns(0);
    setTime(0);
    setIsWon(false);
    setDisabled(false);

    // 이미지가 모두 준비된 뒤 한 번에 공개하고 preview 시작 (재시작 포함)
    const loadId = ++loadIdRef.current;
    setIsPreviewing(false);
    setIsLoadingImages(true);
    preloadImages(selection).then(() => {
      if (loadIdRef.current !== loadId) return;
      setIsLoadingImages(false);
      setIsPreviewing(true);
      setPreviewCountdown(10);
    });
  };

  const handleChoice = (card: CardType) => {
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
  };

  const backToMenu = () => {
    loadIdRef.current++;
    setIsLoadingImages(false);
    setIsPreviewing(false);
    setGameState('menu');
    setChoiceOne(null);
    setChoiceTwo(null);
    setIsWon(false);
    setLeaderboardOpen(false);
  };

  // 카드를 한 장이라도 뒤집은 뒤에만 확인
  const hasProgress = turns > 0 || choiceOne !== null;

  const runAction = (action: 'restart' | 'menu') => {
    setPendingAction(null);
    if (action === 'restart') shuffleCards();
    else backToMenu();
  };

  const requestAction = (action: 'restart' | 'menu') => {
    if (hasProgress && !isWon) setPendingAction(action);
    else runAction(action);
  };

  const saveScore = async () => {
    const newEntry: LeaderboardEntry = {
      id: Date.now().toString(),
      name: playerName,
      difficulty,
      turns,
      time,
      timestamp: Date.now()
    };

    // 1) 로컬 상태 & localStorage 즉시 반영 (UI 반응성)
    const updatedEntries = [...leaderboardEntries, newEntry];
    setLeaderboardEntries(updatedEntries);
    localStorage.setItem('hanbok-leaderboard', JSON.stringify(updatedEntries));

    // 2) /api/scores 서버리스 함수로 저장 (Supabase key 노출 없음)
    try {
      const response = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          player_name: playerName,
          difficulty,
          turns,
          time_taken: time,
        }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      console.log('✅ 점수가 저장되었습니다.');
    } catch (e) {
      console.error('❌ 점수 저장 실패 (localStorage에는 저장됨):', e);
    }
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
    if (cards.length > 0 && cards.every(card => card.matched) && !isWon) {
      setIsWon(true);
      saveScore();
    }
  }, [cards]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prevTurns => prevTurns + 1);
    setDisabled(false);
  };

  const isMismatch = choiceOne !== null && choiceTwo !== null && choiceOne.src !== choiceTwo.src;
  const totalPairs = cards.length / 2;
  const matchedPairs = cards.filter(card => card.matched).length / 2;

  return (
    // Used h-dvh for better mobile browser support (address bar handling)
    <div className="h-dvh flex flex-col items-center py-1 px-3 md:px-8 font-serif text-k-text overflow-hidden relative select-none bg-gradient-to-br from-[#F8F5F2] to-[#eeeae6]">

      {/* Background Decorative elements - Positioned for wider layout */}
      <div className="absolute top-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-k-red opacity-5 rounded-full -translate-x-1/3 -translate-y-1/3 blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-64 h-64 md:w-[32rem] md:h-[32rem] bg-k-blue opacity-5 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl pointer-events-none"></div>

      {gameState === 'menu' ? (
        <div className="flex-1 flex items-center justify-center w-full h-full overflow-y-auto">
          <StartScreen
            onStart={startGame}
            onShowLeaderboard={() => setLeaderboardOpen(true)}
          />
        </div>
      ) : (
        // 제목·상단 바·카드 판을 한 덩어리로 화면 가운데에 배치. 크기와 배열은 index.css의 .game-area
        <div className="self-stretch -mx-3 px-3 md:-mx-8 md:px-8 flex-1 min-h-0 z-10 flex overflow-y-auto custom-scrollbar">
          <div className={`game-area ${difficulty === 'easy' ? 'game-area-easy' : ''} m-auto py-2 flex flex-col items-center gap-3`}>
            <header className="w-full">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => requestAction('menu')}
                    className="p-1 px-2.5 -ml-2 rounded-full active:bg-stone-200 text-stone-500 hover:text-k-navy hover:bg-white/50 transition-all"
                    title="Back to Menu"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <div>
                    <h1 className="text-xl md:text-2xl font-black text-k-navy leading-none">
                      Hanbok Match
                    </h1>
                    <p className="text-[10px] md:text-xs font-sans text-stone-400 font-bold uppercase tracking-wide mt-0.5">
                      {difficulty} • {playerName}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => requestAction('restart')}
                  className="p-2.5 bg-white text-k-navy rounded-full shadow-soft hover:shadow-md border border-stone-100 transition-all active:scale-95 group"
                  title="Restart"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>

              {/* Stats Bar - 세로 패딩 py-3에서 py-1.5로 축소 */}
              <div className="flex justify-between items-center bg-white/60 backdrop-blur-sm rounded-2xl min-h-14 px-5 py-1.5 border border-stone-100 shadow-sm">
                {isLoadingImages ? (
                  <div className="flex items-center justify-center w-full gap-3">
                    <span className="text-2xl">🐾</span>
                    <span className="text-xl font-black text-k-navy leading-tight">Loading cards...</span>
                  </div>
                ) : isPreviewing ? (
                  <div className="flex items-center justify-center w-full gap-3">
                    <span className="hidden sm:inline text-2xl">🐾</span>
                    <div className="flex flex-col items-start sm:items-center flex-shrink-0">
                      <span className="text-stone-400 font-sans text-[10px] uppercase font-bold leading-none">Memorize the cards!</span>
                      <span className="text-xl font-black text-k-red tabular-nums leading-tight">Starting in {previewCountdown}s</span>
                    </div>
                    <div className="flex-1 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-k-red rounded-full transition-all duration-1000"
                        style={{ width: `${(previewCountdown / 10) * 100}%` }}
                      />
                    </div>
                    <button
                      onClick={() => setIsPreviewing(false)}
                      className="flex-shrink-0 px-3 py-2 bg-k-navy hover:bg-k-blue text-white text-sm font-sans font-bold rounded-xl transition-colors"
                    >
                      Skip
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="p-1.5 bg-indigo-50 rounded-lg text-indigo-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-stone-400 font-sans text-[10px] uppercase font-bold leading-none">Turns</span>
                        <span className="text-lg font-bold text-k-navy tabular-nums leading-tight">{turns}</span>
                      </div>
                    </div>
                    <div className="w-px h-8 bg-stone-200/60"></div>
                    <div className="flex flex-col items-center">
                      <span className="text-stone-400 font-sans text-[10px] uppercase font-bold leading-none">Pairs</span>
                      <span className="text-lg font-bold text-k-navy tabular-nums leading-tight">{matchedPairs}/{totalPairs}</span>
                    </div>
                    <div className="w-px h-8 bg-stone-200/60"></div>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end">
                        <span className="text-stone-400 font-sans text-[10px] uppercase font-bold leading-none">Time</span>
                        <span className="text-lg font-bold text-k-navy tabular-nums leading-tight">{time}s</span>
                      </div>
                      <div className="p-1.5 bg-amber-50 rounded-lg text-amber-500">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </header>

            <div className="card-board bg-white/60 border border-stone-200/70 rounded-2xl md:rounded-3xl shadow-soft">
              {cards.map(card => (
                <Card
                  key={card.id}
                  card={card}
                  handleChoice={handleChoice}
                  flipped={card === choiceOne || card === choiceTwo || card.matched || isPreviewing}
                  disabled={disabled || isLoadingImages || isPreviewing}
                  difficulty={difficulty}
                  mismatched={isMismatch && (card === choiceOne || card === choiceTwo)}
                />
              ))}
            </div>
          </div>
        </div>
      )}




      {isWon && (
        <Modal
          turns={turns}
          time={time}
          onRestart={() => shuffleCards()}
          onToMenu={backToMenu}
          onShowLeaderboard={() => setLeaderboardOpen(true)}
        />
      )}

      {pendingAction && (
        <ConfirmDialog
          title={pendingAction === 'restart' ? 'Restart game?' : 'Leave game?'}
          message="Your current progress will be lost."
          confirmLabel={pendingAction === 'restart' ? 'Restart' : 'Leave'}
          onConfirm={() => runAction(pendingAction)}
          onCancel={() => setPendingAction(null)}
        />
      )}

      <Leaderboard
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
        entries={leaderboardEntries}
        initialTab={difficulty}
      />

      <EnvBadge />
    </div>
  );
};

export default App;