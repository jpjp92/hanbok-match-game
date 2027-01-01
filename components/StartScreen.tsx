import React, { useRef, useState } from 'react';
import { StartScreenProps } from '../types';
import Logo from './Logo';
import LanguageToggle from './LanguageToggle';
import { useText } from '../lib/i18n';

// 펼친 카드 장식: 고양이, 토끼, 호랑이, 펭귄, 여우. 휴대폰에서는 양 끝 두 장을 숨긴다
const HERO_IMAGES = ['/images/6.jpg', '/images/10.jpg', '/images/15.jpg', '/images/7.jpg', '/images/3.jpg'];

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

const StartScreen: React.FC<StartScreenProps> = ({ language, onLanguageChange, onStart, onShowLeaderboard }) => {
  const text = useText();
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
    <>
      {/* 게임 화면과 달리 시작 화면만 밤하늘 배경. 스크롤해도 화면 전체를 덮는다 */}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_32%,#46506A,#1B2A41_65%)]"></div>

      <div className="relative flex flex-col items-center w-full max-w-5xl m-auto p-3 animate-fadeIn">
        <div className="mb-4 short:mb-0 short:absolute short:top-2 short:right-2 short:z-10">
          <LanguageToggle language={language} onChange={onLanguageChange} />
        </div>

        {/* 달, 제목, 카드의 크기는 index.css의 .moon이 화면 높이에 맞춰 함께 정한다 */}
        <div className="moon-scene flex flex-col items-center shrink-0">
          <div className="moon">
            <h1 className="text-k-navy">
              <Logo stacked hanClass="text-[#2F5C99]" matchClass="text-k-red-dark" />
            </h1>
          </div>
        <div aria-hidden="true" className="moon-cards relative flex justify-center">
          {HERO_IMAGES.map((src, index) => {
            const offset = index - (HERO_IMAGES.length - 1) / 2;
            return (
              <img
                key={src}
                src={src}
                alt=""
                style={{ transform: `translateY(${offset * offset * 7}px) rotate(${offset * 6}deg)` }}
                className={`moon-card rounded-2xl md:rounded-3xl object-cover border-[3px] md:border-4 border-transparent shadow-card ${Math.abs(offset) === 2 ? 'hidden md:block' : ''} ${offset === 0 ? 'relative z-10' : ''}`}
              />
            );
          })}
        </div>
        </div>
        <p className="text-stone-200 font-sans text-sm md:text-lg text-center mt-4 md:mt-7 mb-3 md:mb-4">{text.tagline}</p>

        <form onSubmit={handleSubmit} noValidate className="w-full max-w-xl shrink-0">
          <label htmlFor="nickname" className="block text-center md:text-left text-sm font-sans font-bold text-stone-200 mb-2">
            {text.nickname}
          </label>
          <div className="flex flex-col md:flex-row gap-5 md:gap-3">
            <div className="relative flex-1">
              <input
                id="nickname"
                ref={inputRef}
                type="text"
                placeholder={text.nicknamePlaceholder}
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
                className={`w-full min-h-[3.75rem] bg-white border-2 rounded-2xl px-5 text-k-navy font-sans font-bold text-lg placeholder:font-normal placeholder:text-stone-500 outline-none transition-colors text-center md:text-left ${showError ? 'border-[#FF8A7A]' : 'border-transparent focus:border-k-yellow'}`}
              />
              {/* 안내가 나타나도 버튼이 밀리지 않게 입력칸 아래 간격에 겹쳐 표시 */}
              {showError && (
                <p id="nickname-error" role="alert" className="absolute inset-x-0 top-full mt-0.5 text-center md:text-left md:pl-1 text-xs leading-4 font-sans font-bold text-[#FFB4A8]">
                  {text.nicknameRequired}
                </p>
              )}
            </div>
            <button
              type="submit"
              className="min-h-[3.75rem] px-4 md:min-w-44 shrink-0 bg-k-yellow border-b-4 border-yellow-600 rounded-2xl font-sans font-black text-2xl text-k-navy active:border-b-0 active:translate-y-1 transition-all hover:brightness-105 focus-visible:outline-white"
            >
              {text.start}
            </button>
          </div>
        </form>

        <button
          onClick={onShowLeaderboard}
          className="mt-3 md:mt-5 short:mt-3 px-4 h-12 shrink-0 rounded-xl font-sans font-bold text-white underline decoration-k-yellow decoration-2 underline-offset-[6px] hover:decoration-4 focus-visible:outline-white"
        >
          {text.leaderboard}
        </button>
      </div>
    </>
  );
};

export default StartScreen;
