import React from 'react';
import { CardProps } from '../types';
import Norigae from './Norigae';
import { HANBOK_IMAGES } from '../constants';
import { useText } from '../lib/i18n';

const Card: React.FC<CardProps> = ({ card, position, tabbable, onFocus, handleChoice, flipped, disabled, backColor, mismatched }) => {
  const text = useText();

  const handleClick = () => {
    if (!disabled && !flipped) {
      handleChoice(card);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) handleClick();
  };

  // 뒤집지 않은 카드의 그림은 알려주지 않는다
  const label = text.card(position, flipped ? text.imageNames[HANBOK_IMAGES.indexOf(card.src)] : null, card.matched);

  // Determine card back color based on stage (Cheong-Hong: Blue-Red traditional concept)
  const backColorClass = backColor === 'blue' ? 'bg-[#4A6FA5]' : 'bg-[#d65050]';

  // 뒤집힌 뒤 맞으면 살짝 커지고, 틀리면 흔들림
  const resultAnimation = card.matched ? 'motion-safe:animate-pop' : mismatched ? 'motion-safe:animate-shake' : '';

  return (
    // 폭은 카드 판의 칸, 비율은 단계(--card-ratio)가 정한다
    <div
      className={`relative group w-full [aspect-ratio:var(--card-ratio)] rounded-xl md:rounded-3xl perspective-1000 cursor-pointer ${resultAnimation}`}
      role="button"
      tabIndex={tabbable ? 0 : -1}
      aria-label={label}
      aria-disabled={disabled || flipped}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={onFocus}
    >
      <div
        className={`relative w-full h-full duration-300 preserve-3d transition-transform ${flipped ? 'rotate-y-180' : ''}`}
      >
        {/* Back of Card (Traditional Hanbok Style) */}
        <div className={`absolute inset-0 w-full h-full backface-hidden rounded-xl md:rounded-3xl shadow-card border-[3px] md:border-4 border-white overflow-hidden z-20 ${backColorClass}`}>

          {/* Traditional Lattice Pattern (Changhoji / Munsal) */}
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `
                    linear-gradient(45deg, #fff 1px, transparent 1px),
                    linear-gradient(-45deg, #fff 1px, transparent 1px)
                 `,
              backgroundSize: '12px 12px'
            }}
          ></div>

          {/* Inner Border (Double line effect) */}
          <div className="absolute inset-1.5 md:inset-2 border border-white/30 rounded-lg md:rounded-2xl"></div>

          {/* Corner Decorations (Gwijangsik styling) */}
          <div className="absolute top-1.5 left-1.5 w-3 h-3 md:w-5 md:h-5 border-t-2 border-l-2 border-white/60 rounded-tl-lg"></div>
          <div className="absolute top-1.5 right-1.5 w-3 h-3 md:w-5 md:h-5 border-t-2 border-r-2 border-white/60 rounded-tr-lg"></div>
          <div className="absolute bottom-1.5 left-1.5 w-3 h-3 md:w-5 md:h-5 border-b-2 border-l-2 border-white/60 rounded-bl-lg"></div>
          <div className="absolute bottom-1.5 right-1.5 w-3 h-3 md:w-5 md:h-5 border-b-2 border-r-2 border-white/60 rounded-br-lg"></div>

          {/* Center Emblem (Norigae / Maedeup Style) */}
          <div className="absolute inset-0 flex items-center justify-center">
            <Norigae />
          </div>
        </div>

        {/* Front of Card (Image) */}
        <div className="absolute inset-0 w-full h-full rotate-y-180 backface-hidden rounded-xl md:rounded-3xl overflow-hidden shadow-card bg-white border-[3px] md:border-4 border-white z-10">
          <div className="w-full h-full relative">
            <img
              src={card.src}
              alt="card front"
              // 맞춘 카드는 뒤집힌 그림을 확인할 시간을 준 뒤 회색빛으로 전환
              className={`w-full h-full object-cover transition duration-500 ${card.matched ? 'delay-300 grayscale-[70%] opacity-60' : ''}`}
              decoding="sync"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://placehold.co/400x500?text=Hanbok';
              }}
            />
            {/* Inner frame overlay */}
            <div className="absolute inset-0 border-2 md:border-[3px] border-rose-100/50 pointer-events-none rounded-lg md:rounded-2xl"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Card;