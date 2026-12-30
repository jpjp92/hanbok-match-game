import React, { useEffect } from 'react';
import { ConfirmDialogProps } from '../types';

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ title, message, confirmLabel, onConfirm, onCancel }) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-k-navy/60 backdrop-blur-sm animate-fadeIn" onClick={onCancel}></div>

      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-message"
        className="relative bg-white rounded-3xl shadow-2xl p-6 md:p-8 max-w-xs w-full text-center animate-fadeInUp"
      >
        <h2 id="confirm-title" className="text-xl font-black text-k-navy mb-2">{title}</h2>
        <p id="confirm-message" className="text-sm text-stone-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button
            autoFocus
            onClick={onCancel}
            className="flex-1 py-3 bg-k-navy hover:bg-k-blue text-white font-bold rounded-xl transition-colors"
          >
            Keep Playing
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 hover:bg-stone-100 text-stone-500 font-bold rounded-xl border border-stone-200 transition-colors"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
