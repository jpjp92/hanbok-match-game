import React from 'react';

// 파비콘(public/favicon.svg)과 같은 꽃 문양
const FlowerEmblem: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="8 8 48 48" className={className}>
    <circle cx="32" cy="32" r="22" className="fill-white stroke-k-yellow" strokeWidth="4" />
    <g className="fill-k-red">
      <circle cx="32" cy="22.5" r="6.5" />
      <circle cx="41.5" cy="32" r="6.5" />
      <circle cx="32" cy="41.5" r="6.5" />
      <circle cx="22.5" cy="32" r="6.5" />
    </g>
    <circle cx="32" cy="32" r="5" className="fill-k-yellow" />
  </svg>
);

export default FlowerEmblem;
