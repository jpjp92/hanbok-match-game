import React from 'react';
import { SaveStatus } from '../types';
import { useText } from '../lib/i18n';

const SaveNotice: React.FC<{ status: SaveStatus; onRetry: () => void }> = ({ status, onRetry }) => {
  const text = useText();
  const failure = status === 'saving' || status === 'saved' ? null : text.saveFailures[status];

  return (
    <div role="status" className="mb-5 font-sans text-sm">
      {!failure ? (
        <p className={`font-bold ${status === 'saved' ? 'text-k-blue' : 'text-stone-600'}`}>
          {status === 'saved' ? text.saved : text.saving}
        </p>
      ) : (
        <div className="rounded-xl border border-k-red/30 bg-k-red/10 p-3">
          <p className="font-bold text-k-red-dark">{failure.title}</p>
          <p className="mt-1 text-xs text-stone-600">{failure.message}</p>
          {status !== 'rejected' && (
            <button
              onClick={onRetry}
              className="mt-2 px-4 py-2 bg-white hover:bg-stone-50 text-k-red-dark font-bold rounded-lg border border-k-red/30 transition-colors"
            >
              {text.tryAgain}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default SaveNotice;
