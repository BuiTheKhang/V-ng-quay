import React, { useEffect } from 'react';
import { Crown, Download, Trophy, X } from 'lucide-react';
import { PrizeTier, PrizeTierId, WinnerRecord } from '../types/luckyDraw';

interface AllWinnersModalProps {
  isOpen: boolean;
  prizes: PrizeTier[];
  winners: WinnerRecord[];
  onClose: () => void;
  onExportCsv: () => void;
}

const CONFETTI_PIECES = [
  { left: '6%', delay: '0s', color: '#DFAC26' },
  { left: '14%', delay: '0.18s', color: '#0F172A' },
  { left: '22%', delay: '0.07s', color: '#F59E0B' },
  { left: '31%', delay: '0.24s', color: '#3B82F6' },
  { left: '41%', delay: '0.04s', color: '#DFAC26' },
  { left: '50%', delay: '0.15s', color: '#10B981' },
  { left: '60%', delay: '0.1s', color: '#0F172A' },
  { left: '70%', delay: '0.22s', color: '#F59E0B' },
  { left: '79%', delay: '0.12s', color: '#DFAC26' },
  { left: '88%', delay: '0.2s', color: '#6366F1' },
  { left: '94%', delay: '0.06s', color: '#DFAC26' },
];

const PRIZE_TROPHY_STYLES: Record<
  PrizeTierId,
  {
    cupContainerClass: string;
    badgeClass: string;
  }
> = {
  special: {
    cupContainerClass:
      'bg-gradient-to-br from-[#DFAC26] to-[#F3CA52] text-[#0B1730] ring-2 ring-[#DFAC26]/35 shadow-sm',
    badgeClass:
      'bg-gradient-to-r from-[#DFAC26] to-[#F3CA52] text-[#0B1730] border border-[#C69312]',
  },
  first: {
    cupContainerClass:
      'bg-[#0F172A] text-[#FDE68A] ring-2 ring-[#0F172A]/15 shadow-xs',
    badgeClass: 'bg-[#0F172A] text-[#FDE68A] border border-[#0F172A]',
  },
  second: {
    cupContainerClass:
      'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs',
    badgeClass: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  },
  third: {
    cupContainerClass:
      'bg-sky-50 text-sky-700 border border-sky-200 shadow-2xs',
    badgeClass: 'bg-sky-100 text-sky-800 border border-sky-200',
  },
};

function TrophyCupWithNumber({
  rank,
  cupColor,
  numberColor,
}: {
  rank: '1' | '2' | '3';
  cupColor: string;
  numberColor: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-7 h-7"
      fill="none"
      aria-hidden="true"
    >
      {/* Left & right handles */}
      <path
        d="M8 7H4.5C3.67 7 3 7.67 3 8.5V10.5C3 12.98 4.86 15.03 7.27 15.32"
        stroke={cupColor}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M24 7H27.5C28.33 7 29 7.67 29 8.5V10.5C29 12.98 27.14 15.03 24.73 15.32"
        stroke={cupColor}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Cup bowl */}
      <path
        d="M8 5.5C8 4.67 8.67 4 9.5 4H22.5C23.33 4 24 4.67 24 5.5V12.5C24 16.92 20.42 20.5 16 20.5C11.58 20.5 8 16.92 8 12.5V5.5Z"
        fill={cupColor}
      />
      {/* Stem & pedestal base */}
      <path
        d="M16 20.5V24.5M11.5 24.5H20.5M10 27.5H22"
        stroke={cupColor}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Rank number centered inside cup bowl */}
      <text
        x="16"
        y="14.7"
        textAnchor="middle"
        fill={numberColor}
        fontSize="10.5"
        fontWeight="800"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {rank}
      </text>
    </svg>
  );
}

function renderTrophyIcon(prizeId: PrizeTierId) {
  switch (prizeId) {
    case 'special':
      return <Crown className="w-6 h-6" />;
    case 'first':
      return (
        <TrophyCupWithNumber
          rank="1"
          cupColor="#FDE68A"
          numberColor="#0F172A"
        />
      );
    case 'second':
      return (
        <TrophyCupWithNumber
          rank="2"
          cupColor="#047857"
          numberColor="#FFFFFF"
        />
      );
    case 'third':
      return (
        <TrophyCupWithNumber
          rank="3"
          cupColor="#0369A1"
          numberColor="#FFFFFF"
        />
      );
  }
}

export const AllWinnersModal: React.FC<AllWinnersModalProps> = ({
  isOpen,
  prizes,
  winners,
  onClose,
  onExportCsv,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-winners-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gold-Navy Accent Bar */}
        <div
          className="h-2 w-full"
          style={{
            background:
              'linear-gradient(90deg, #0B1730 0%, #DFAC26 50%, #0B1730 100%)',
          }}
        />

        {/* Celebratory Confetti Overlay */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-80 overflow-hidden z-20"
          aria-hidden="true"
        >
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

        {/* Header */}
        <div
          className="px-6 sm:px-8 py-6 text-center relative"
          style={{
            background:
              'linear-gradient(180deg, #0B1730 0%, #14274E 100%)',
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bảng tổng kết"
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mx-auto w-13 h-13 rounded-2xl bg-gradient-to-br from-[#DFAC26] to-[#F3CA52] text-[#0B1730] ring-4 ring-[#DFAC26]/25 shadow-[0_0_24px_rgba(223,172,38,0.4)] flex items-center justify-center mb-3">
            <Trophy className="w-6 h-6" />
          </div>

          <p className="text-[11px] font-extrabold tracking-[0.22em] text-[#F5D67B] uppercase">
            Hoàn tất chương trình quay số
          </p>
          <h3
            id="all-winners-modal-title"
            className="mt-1.5 text-xl sm:text-2xl font-extrabold text-white tracking-tight"
          >
            Danh Sách Tổng Kết Trúng Thưởng
          </h3>
        </div>

        {/* All Prizes & Winners List */}
        <div className="p-6 sm:p-7 space-y-3 bg-[#FAFBFD] max-h-[60vh] overflow-y-auto relative z-10">
          {prizes.map((prize) => {
            const matchedWinner = winners.find((w) => w.prizeId === prize.id);
            const isSpecial = prize.id === 'special';
            const trophyStyle = PRIZE_TROPHY_STYLES[prize.id];

            return (
              <div
                key={prize.id}
                className={`rounded-xl border px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-colors ${
                  isSpecial
                    ? 'bg-gradient-to-r from-[#FFF9EA] via-[#FFFDF7] to-[#FFF9EA] border-[#DFAC26] shadow-xs'
                    : 'bg-white border-slate-200/90'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {/* Trophy / Cup Icon Container */}
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${trophyStyle.cupContainerClass}`}
                  >
                    {renderTrophyIcon(prize.id)}
                  </div>

                  <div className="min-w-0">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold ${trophyStyle.badgeClass}`}
                    >
                      {prize.name}
                    </span>
                    <p className="text-xs font-medium text-slate-600 mt-1 truncate">
                      {prize.prizeTitle}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right pl-14 sm:pl-0">
                  {matchedWinner ? (
                    <span className="inline-block text-base sm:text-lg font-extrabold text-[#0B1730]">
                      {matchedWinner.participantName}
                    </span>
                  ) : (
                    <span className="text-xs italic text-slate-400">Chưa có kết quả</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="px-6 sm:px-7 py-4 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-end gap-3">
          <button
            type="button"
            onClick={onExportCsv}
            disabled={winners.length === 0}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Xuất kết quả (CSV)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0B1730] hover:bg-slate-800 text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
