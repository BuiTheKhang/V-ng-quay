import React, { useState } from 'react';
import { RotateCcw, Users, Volume2, VolumeX } from 'lucide-react';
import { ToolbarProps } from '../types/luckyDraw';

export const Toolbar: React.FC<ToolbarProps> = ({
  soundEnabled,
  isSpinning,
  onToggleSound,
  onRequestReset,
  onOpenParticipantModal,
}) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30">
      <div className="w-full px-4 sm:px-6 h-[56px] sm:h-[60px] flex items-center justify-between gap-4">
        {/* Left: US Buildings Logo & Title */}
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="shrink-0 flex items-center">
            {!logoError ? (
              <img
                src="/assets/aistudio/1_New_main_logo_4f74b23c.png"
                alt="US Buildings"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-9 sm:h-10 w-auto object-contain select-none"
              />
            ) : (
              <span className="text-base font-black tracking-tight text-[#0F172A] select-none">
                US BUILDINGS
              </span>
            )}
          </div>

          <div className="h-6 sm:h-7 w-px bg-slate-200 shrink-0" aria-hidden="true" />

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-extrabold tracking-wide text-[#0F172A] uppercase truncate leading-tight">
              Bốc Thăm Trúng Thưởng
            </h1>
            <p className="text-[11px] text-slate-500 truncate">
              Internal Event Lucky Draw Portal
            </p>
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSound}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            aria-label={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
              soundEnabled
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300'
                : 'border-slate-200 bg-slate-100 text-slate-400 hover:text-slate-600'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            disabled={isSpinning}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Làm mới</span>
          </button>

          <button
            type="button"
            onClick={onOpenParticipantModal}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>Danh sách tham gia</span>
          </button>
        </div>
      </div>
    </header>
  );
};
