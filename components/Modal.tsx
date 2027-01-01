import React from 'react';
import { ModalProps } from '../types';
import SaveNotice from './SaveNotice';
import { useText } from '../lib/i18n';
import { useDialog } from '../lib/useDialog';

const PRIMARY = 'w-full px-4 py-3.5 bg-k-yellow hover:brightness-105 text-k-navy text-lg leading-tight font-sans font-black rounded-2xl transition';

const Modal: React.FC<ModalProps> = ({ stage, stageCount, turns, time, saveStatus, onRetrySave, onNextStage, onRestart, onToMenu, onShowLeaderboard }) => {
  const isFinal = stage === stageCount;
  const text = useText();
  const dialogRef = useDialog();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-k-navy/60 backdrop-blur-md animate-fadeIn"></div>

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-title"
        className="relative outline-none bg-white rounded-3xl shadow-2xl p-6 pt-8 max-w-xs w-full text-center max-h-full overflow-y-auto animate-fadeInUp"
      >
        <h2 id="result-title" className="text-3xl leading-tight font-black text-k-navy">
          {isFinal ? text.allClear : text.stageClear(stage)}
        </h2>

        {!isFinal ? (
          <>
            {/* 진행한 단계. 턴과 시간은 게임 화면 위쪽에 계속 보이므로 여기서는 생략 */}
            <div aria-hidden="true" className="flex justify-center gap-2 mt-4 mb-6">
              {Array.from({ length: stageCount }, (_, index) => (
                <span key={index} className={`h-3 rounded-full ${index < stage ? 'w-7 bg-k-yellow' : 'w-3 bg-stone-200'}`}></span>
              ))}
            </div>
            <button autoFocus onClick={onNextStage} className={PRIMARY}>
              {text.nextStage}
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 mb-3 text-xl font-sans font-black text-k-blue">{text.result(turns, time)}</p>
            <SaveNotice status={saveStatus} onRetry={onRetrySave} />
            <div className="flex flex-col gap-3">
              <button onClick={onRestart} className={PRIMARY}>
                {text.playAgain}
              </button>
              <button
                onClick={onShowLeaderboard}
                className="w-full px-4 py-3.5 bg-k-navy hover:bg-k-blue text-white leading-tight font-sans font-bold rounded-2xl transition-colors"
              >
                {text.leaderboard}
              </button>
              <button
                onClick={onToMenu}
                className="w-full px-4 py-3.5 hover:bg-stone-100 text-stone-600 leading-tight font-sans font-bold rounded-2xl border border-stone-300 transition-colors"
              >
                {text.mainMenu}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Modal;
