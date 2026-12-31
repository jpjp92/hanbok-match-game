import React from 'react';

// 노리개 문양. 카드 뒷면과 2단계 판의 가운데 칸에 쓴다
const Norigae: React.FC = () => (
  <div className="relative w-1/2 flex flex-col items-center justify-center">

    {/* The Pendant Main Body */}
    <div className="relative w-full aspect-square bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-k-yellow">
      {/* Inner Decorative Ring */}
      <div className="absolute inset-1 rounded-full border border-dashed border-stone-300"></div>

      {/* Traditional Pattern SVG */}
      <svg viewBox="0 0 100 100" className="w-1/2 h-1/2 text-k-red/80 drop-shadow-sm">
        <path
          fill="currentColor"
          d="M50 20c-5 0-10 5-10 10s5 10 10 10 10-5 10-10-5-10-10-10zm25 25c0-5-5-10-10-10s-10 5-10 10 5 10 10 10 10-5 10-10zM25 45c0-5 5-10 10-10s10 5 10 10-5 10-10 10-10-5-10-10zm25 25c-5 0-10 5-10 10s5 10 10 10 10-5 10-10-5-10-10-10z"
        />
        <circle cx="50" cy="50" r="8" className="fill-k-yellow" />
      </svg>
    </div>

    {/* Tassel (Norigae) hanging down */}
    <div className="absolute top-full mt-[-4px] flex flex-col items-center opacity-90">
      {/* Knot */}
      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-k-yellow rounded-full mb-0.5 shadow-sm"></div>
      {/* Tassel Threads */}
      <div className="flex gap-0.5 md:gap-1">
        <div className="w-0.5 h-3 md:w-1 md:h-5 bg-white/80 rounded-b-full"></div>
        <div className="w-0.5 h-4 md:w-1 md:h-7 bg-k-yellow rounded-b-full"></div>
        <div className="w-0.5 h-3 md:w-1 md:h-5 bg-white/80 rounded-b-full"></div>
      </div>
    </div>

  </div>
);

export default Norigae;
