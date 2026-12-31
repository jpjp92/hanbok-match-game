import React, { useRef, useState } from 'react';
import { StartScreenProps } from '../types';
import { STAGES } from '../stages';
import FlowerEmblem from './FlowerEmblem';

// 시작 화면 카드 장식에 쓰는 그림: 토끼, 호랑이, 펭귄 (공유 이미지와 같음)
const HERO_IMAGES = ['/images/10.jpg', '/images/15.jpg', '/images/7.jpg'];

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
        <div className="inline-block mb-3 md:mb-4">
            <span className="text-k-red-dark text-xs md:text-base tracking-[0.4em] font-sans font-bold uppercase border-b-2 border-k-red pb-1">Memory Game</span>
        </div>
        <h1 className="text-5xl sm:text-6xl md:text-8xl font-black text-k-navy mb-3 md:mb-6 tracking-tight drop-shadow-sm leading-tight">
            <span className="text-k-blue">Han</span>bok <span className="text-k-red">Match</span>
        </h1>
        <p className="text-stone-600 font-sans text-sm md:text-lg">Flip the cards, find the pairs, clear {STAGES.length} stages!</p>
        {/* 단계 수만큼 펼친 카드 장식. 그림과 뒷면이 번갈아 나온다. 높이가 낮은 화면에서는 숨김 */}
        <div aria-hidden="true" className="flex justify-center mt-4 md:mt-5 pb-2 [@media(max-height:560px)]:hidden">
          {STAGES.map((_, index) => {
            const offset = index - (STAGES.length - 1) / 2;
            const image = index % 2 === 0 ? HERO_IMAGES[index / 2] : undefined;
            return (
              <span
                key={index}
                style={{ transform: `translateY(${offset * offset * 3}px) rotate(${offset * 7}deg)` }}
                className={`w-14 h-[4.25rem] md:w-20 md:h-24 -mx-0.5 md:-mx-1 flex items-center justify-center overflow-hidden rounded-xl md:rounded-2xl border-2 md:border-[3px] border-white shadow-soft ${index === 1 ? 'bg-k-blue' : 'bg-k-red'} ${offset === 0 ? 'relative z-10' : ''}`}
              >
                {image ? (
                  <img src={image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FlowerEmblem className="w-7 h-7 md:w-10 md:h-10" />
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Main Interaction Container - Vertical Stack */}
      <div className="w-full max-w-md flex flex-col gap-5 md:gap-6 shrink-0">
          
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 md:gap-6">
            <div className="w-full">
              <label htmlFor="nickname" className="block text-center text-xs font-sans font-bold text-stone-600 uppercase tracking-wider mb-2">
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
                className={`w-full bg-white/80 md:bg-white/50 border-2 focus:bg-white rounded-2xl px-5 py-4 text-k-navy font-bold placeholder:font-normal placeholder:text-stone-500 outline-none transition-all shadow-sm focus:shadow-md text-center text-lg md:text-xl ${showError ? 'border-k-red' : 'border-stone-200 focus:border-k-blue'}`}
              />
              {/* 안내가 나타나도 아래 버튼이 밀리지 않게 입력칸과 버튼 사이 간격에 겹쳐 표시 */}
              <div className="relative">
                {showError && (
                  <p id="nickname-error" role="alert" className="absolute inset-x-0 top-0.5 text-center text-xs leading-4 font-sans font-bold text-k-red-dark">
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
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-k-navy text-white rounded-2xl font-sans font-bold shadow-soft hover:shadow-lg hover:bg-slate-800 active:scale-95 transition-all text-sm md:text-base group"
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