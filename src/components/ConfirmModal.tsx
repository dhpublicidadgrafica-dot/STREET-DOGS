import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ConfirmModalState } from '../types/pos';

interface ConfirmModalProps {
  modal: ConfirmModalState | null;
  onClose: () => void;
}

export function ConfirmModal({ modal, onClose }: ConfirmModalProps) {
  useEffect(() => {
    if (!modal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modal, onClose]);

  if (!modal) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-[#141418] rounded-2xl max-w-md w-full p-6 shadow-2xl border border-zinc-700/80 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 id="confirm-modal-title" className="font-bold text-white text-base leading-snug">
            {modal.title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="min-w-[36px] min-h-[36px] -mt-1.5 -mr-1.5 flex items-center justify-center rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-zinc-300 leading-relaxed">{modal.body}</p>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-zinc-700 text-zinc-300 font-semibold text-sm hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={modal.onConfirm}
            className={`min-h-[44px] px-5 py-2 rounded-xl font-bold text-sm transition-colors whitespace-nowrap shrink-0 ${
              modal.danger
                ? 'bg-[#EF4444] hover:bg-red-500 text-white'
                : 'bg-[#FACC15] hover:bg-yellow-300 text-[#0B0B0D]'
            }`}
          >
            {modal.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
