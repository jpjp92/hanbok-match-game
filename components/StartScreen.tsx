import React, { useRef, useState } from 'react';
import { StartScreenProps } from '../types';
import { STAGES } from '../stages';

const NICKNAME_KEY = 'hanbok-nickname';

// 저장소를 쓸 수 없는 브라우저 설정에서도 게임은 시작할 수 있어야 한다
const loadNickname = () => {
  try {
    return (localStorage.getItem(NICKNAME_KEY) ?? '').slice(0, 12);
  } catch {
    return '';
  }
};

const saveNickname = (name: string) => {
  try {
    localStorage.setItem(NICKNAME_KEY, name);
  } catch {
    // 다음 방문 때 다시 입력하면 된다
  }
};

const StartScreen: React.FC<StartScreenProps> = ({ onStart, onShowLeaderboard }) => {
  const [name, setName] = useState(loadNickname);
  const [showError, setShowError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nickname = name.trim();
    if (!nickname) {
      setShowError(true);
      inputRef.current?.focus();
      return;
    }
    saveNickname(nickname);
    onStart(nickname);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-5xl m-auto p-4 z-20 animate-fadeIn min-h-[60vh]">
      
      {/* Logo / Title Section */}
      <div className="text-center mb-8 md:mb-12 relative shrink-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-k-red/10 rounded-full blur-3xl -z-10"></div>
        <div className="inline-block mb-3 md:mb-4">
            <span className="text-k-red text-xs md:text-base tracking-[0.4em] font-sans font-bold uppercase border-b-2 border-k-red pb-1">Memory Game</span>
        </div>
        <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-k-navy mb-3 md:mb-6 tracking-tight drop-shadow-sm leading-tight">
            <span className="text-k-blue">Han</span>bok <span className="text-k-red">Match</span>
        </h1>
        <p className="text-stone-500 font-serif italic text-lg md:text-xl">Clear all {STAGES.length} stages</p>
        {/* 단계 수만큼 펼친 카드 장식. 색은 게임의 단계별 카드 뒷면과 같다. 높이가 낮은 화면에서는 숨김 */}
        <div aria-hidden="true" className="flex justify-center mt-4 md:mt-5 pb-1 [@media(max-height:560px)]:hidden">
          {STAGES.map((_, index) => {
            const offset = index - (STAGES.length - 1) / 2;
            return (
              <span
                key={index}
                style={{ transform: `translateY(${offset * offset * 2}px) rotate(${offset * 8}deg)` }}
                className={`w-9 h-12 md:w-11 md:h-14 -mx-1 flex items-center justify-center rounded-md md:rounded-lg border-2 border-white shadow-soft ${index % 2 === 0 ? 'bg-k-blue' : 'bg-k-red'}`}
              >
                <span className="w-4 h-4 md:w-5 md:h-5 flex items-center justify-center rounded-full bg-white border-2 border-k-yellow">
                  <span className="w-1 h-1 rounded-full bg-k-red"></span>
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Interaction Container - Vertical Stack */}
      <div className="w-full max-w-md flex flex-col gap-5 md:gap-6 shrink-0">
          
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 md:gap-6">
            <div className="w-full">
              <label htmlFor="nickname" className="block text-center text-[10px] md:text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                Nickname
              </label>
              <input
                id="nickname"
                ref={inputRef}
                type="text"
                placeholder="Enter Nickname"
                autoComplete="nickname"
                maxLength={12}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setShowError(false);
                }}
                aria-required="true"
                aria-invalid={showError}
                aria-describedby={showError ? 'nickname-error' : undefined}
                className={`w-full bg-white/80 md:bg-white/50 border-2 focus:bg-white rounded-2xl px-5 py-4 text-k-navy font-bold placeholder-stone-300 outline-none transition-all shadow-sm focus:shadow-md text-center text-lg md:text-xl ${showError ? 'border-k-red' : 'border-stone-200 focus:border-k-blue'}`}
              />
              {/* 안내가 나타나도 아래 버튼이 밀리지 않게 입력칸과 버튼 사이 간격에 겹쳐 표시 */}
              <div className="relative">
                {showError && (
                  <p id="nickname-error" role="alert" className="absolute inset-x-0 top-0.5 text-center text-xs leading-4 font-sans font-bold text-k-red">
                    Please enter a nickname
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-k-yellow border-b-4 border-yellow-600 rounded-2xl active:border-b-0 active:translate-y-1 transition-all py-4 md:py-5 hover:brightness-105"
            >
              <span className="block text-2xl md:text-3xl font-black text-k-navy font-sans uppercase tracking-wide leading-none">Start</span>
            </button>
          </form>

          {/* Leaderboard Button */}
          <div className="w-full mt-2">
              <button 
                onClick={onShowLeaderboard}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-k-navy text-white rounded-xl font-bold shadow-soft hover:shadow-lg hover:bg-slate-800 active:scale-95 transition-all text-sm md:text-base group"
              >
                <span className="group-hover:scale-110 transition-transform duration-300">🏆</span>
                <span>View Hall of Fame</span>
              </button>
          </div>
      </div>
    </div>
  );
};

export default StartScreen;