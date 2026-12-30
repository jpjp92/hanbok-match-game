import React from 'react';

// 운영이 아닌 Vercel 배포에서만 표시 (값은 vite.config.ts에서 빌드 시 주입)
const EnvBadge: React.FC = () => {
  if (!__ENV_LABEL__) return null;

  return (
    <div
      className="fixed bottom-2 left-2 z-[60] px-2 py-1 rounded bg-k-navy text-white text-xs font-sans font-bold pointer-events-none"
    >
      {__ENV_LABEL__}
    </div>
  );
};

export default EnvBadge;
