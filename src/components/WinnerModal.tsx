import React, { useEffect } from 'react';
import { Award, RotateCcw, X } from 'lucide-react';
import { WinnerModalProps } from '../types/luckyDraw';

const CONFETTI_PIECES = [
  { left: '8%', delay: '0s', color: '#DFAC26' },
  { left: '16%', delay: '0.15s', color: '#0F172A' },
  { left: '25%', delay: '0.08s', color: '#F59E0B' },
  { left: '34%', delay: '0.22s', color: '#3B82F6' },
  { left: '44%', delay: '0.05s', color: '#DFAC26' },
  { left: '53%', delay: '0.18s', color: '#10B981' },
  { left: '62%', delay: '0.1s', color: '#0F172A' },
  { left: '72%', delay: '0.25s', color: '#F59E0B' },
  { left: '81%', delay: '0.12s', color: '#DFAC26' },
  { left: '90%', delay: '0.2s', color: '#6366F1' },
];

export const WinnerModal: React.FC<WinnerModalProps> = ({
  winner,
  prizeTitle,
  onClose,
  onRevokeAndRedraw,
}) => {
  useEffect(() => {
    if (!winner) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [winner, onClose]);

  if (!winner) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent */}
        <div
          className="h-2 w-full"
          style={{
            background:
              'linear-gradient(90deg, #0F172A 0%, #DFAC26 50%, #0F172A 100%)',
          }}
        />

        {/* Subtle Confetti Overlay */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              style={{
                left: piece.left,
                animationDelay: piece.delay,
                backgroundColor: piece.color,
              }}
              className="animate-confetti absolute top-0 w-2.5 h-3.5 rounded-[2px] opacity-90"
            />
          ))}
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng thông báo"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Body */}
        <div className="px-8 pt-9 pb-8 text-center relative z-10">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-4">
            <Award className="w-7 h-7" />
          </div>

          <p className="text-xs font-bold tracking-[0.2em] text-amber-600 uppercase">
            Chúc mừng
          </p>

          <h3
            id="winner-modal-title"
            className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight"
          >
            {winner.participantName}
          </h3>

          <div className="mt-6 rounded-xl bg-amber-50/70 border border-amber-200/80 px-4 py-3.5">
            <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
              {winner.prizeName}
            </p>
            <p className="text-sm font-bold text-[#0F172A] mt-0.5">{prizeTitle}</p>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onRevokeAndRedraw(winner.id)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Hủy kết quả (Vắng mặt)</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-bold transition-colors cursor-pointer"
            >
              Xác nhận &amp; Tiếp tục
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
