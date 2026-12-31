import React from 'react';
import { SaveFailure, SaveStatus } from '../types';

const FAILURES: Record<SaveFailure, { title: string; message: string; canRetry: boolean }> = {
  offline: {
    title: 'You are offline',
    message: 'Your score is not saved yet. Reconnect and try again before leaving this screen.',
    canRetry: true,
  },
  'no-response': {
    title: 'No response from the server',
    message: 'Your score may already be saved. You can try again safely. It will not be saved twice.',
    canRetry: true,
  },
  server: {
    title: 'Score not saved',
    message: 'The server had a problem. Try again in a moment before leaving this screen.',
    canRetry: true,
  },
  rejected: {
    title: 'Score not accepted',
    message: 'This score cannot be saved. Refresh the page before playing again.',
    canRetry: false,
  },
};

const SaveNotice: React.FC<{ status: SaveStatus; onRetry: () => void }> = ({ status, onRetry }) => {
  const failure = status === 'saving' || status === 'saved' ? null : FAILURES[status];

  return (
    <div role="status" className="mb-5 font-sans text-sm">
      {!failure ? (
        <p className={`font-bold ${status === 'saved' ? 'text-k-blue' : 'text-stone-600'}`}>
          {status === 'saved' ? '✓ Score saved' : 'Saving your score...'}
        </p>
      ) : (
        <div className="rounded-xl border border-k-red/30 bg-k-red/10 p-3">
          <p className="font-bold text-k-red-dark">{failure.title}</p>
          <p className="mt-1 text-xs text-stone-600">{failure.message}</p>
          {failure.canRetry && (
            <button
              onClick={onRetry}
              className="mt-2 px-4 py-2 bg-white hover:bg-stone-50 text-k-red-dark font-bold rounded-lg border border-k-red/30 transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SaveNotice;
