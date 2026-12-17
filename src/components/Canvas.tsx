import React, { useEffect, useRef } from 'react';
import { Award, CheckCircle2, Play, Square, Trophy } from 'lucide-react';
import { CanvasProps, Participant } from '../types/luckyDraw';

function shuffleParticipants(list: Participant[]): Participant[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const Canvas: React.FC<CanvasProps> = ({
  prizes,
  selectedPrizeId,
  wonPrizeIds,
  onSelectPrize,
  drawStatus,
  displayedParticipant,
  eligibleParticipants,
  remainingCount,
  spinTimeLeftMs,
  spinDurationMs,
  onStartDraw,
  onStopDraw,
  onOpenSummaryModal,
}) => {
  const activePrize = prizes.find((p) => p.id === selectedPrizeId) ?? prizes[0];
  const isSpinning = drawStatus === 'spinning';
  const isWon = drawStatus === 'won';
  const isCurrentPrizeAlreadyWon = wonPrizeIds.has(activePrize.id);
  const allPrizesCompleted = prizes.every((p) => wonPrizeIds.has(p.id));

  const spinningNameRef = useRef<HTMLHeadingElement | null>(null);
  const ghostTopRef = useRef<HTMLSpanElement | null>(null);
  const ghostBottomRef = useRef<HTMLSpanElement | null>(null);
  const poolRef = useRef<Participant[]>(eligibleParticipants);
  poolRef.current = eligibleParticipants;

  useEffect(() => {
    if (!isSpinning || poolRef.current.length === 0) {
      return;
    }

    let deck = shuffleParticipants(poolRef.current);
    let idx = 0;

    const updateBlurredLayers = (index: number) => {
      const len = deck.length;
      const mainName = deck[index % len].fullName;
      const topName = deck[(index + Math.max(1, Math.floor(len / 3))) % len].fullName;
      const bottomName = deck[(index + Math.max(2, Math.floor((len * 2) / 3))) % len].fullName;

      if (spinningNameRef.current) {
        spinningNameRef.current.textContent = mainName;
      }
      if (ghostTopRef.current) {
        ghostTopRef.current.textContent = len > 1 ? topName : '';
      }
      if (ghostBottomRef.current) {
        ghostBottomRef.current.textContent = len > 2 ? bottomName : '';
      }
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      if (spinningNameRef.current) {
        spinningNameRef.current.style.filter = 'none';
        spinningNameRef.current.textContent = deck[0].fullName;
      }
      if (ghostTopRef.current) ghostTopRef.current.textContent = '';
      if (ghostBottomRef.current) ghostBottomRef.current.textContent = '';

      const calmInterval = window.setInterval(() => {
        idx = (idx + 1) % deck.length;
        if (spinningNameRef.current) {
          spinningNameRef.current.textContent = deck[idx].fullName;
        }
      }, 400);
      return () => window.clearInterval(calmInterval);
    }

    updateBlurredLayers(0);
    let rafId = 0;

    const cycleNextName = () => {
      idx += 1;
      if (idx >= deck.length) {
        const lastShown = deck[deck.length - 1]?.id;
        deck = shuffleParticipants(poolRef.current);
        if (deck.length > 1 && deck[0].id === lastShown) {
          [deck[0], deck[1]] = [deck[1], deck[0]];
        }
        idx = 0;
      }

      updateBlurredLayers(idx);
      rafId = window.requestAnimationFrame(cycleNextName);
    };

    rafId = window.requestAnimationFrame(cycleNextName);
    return () => window.cancelAnimationFrame(rafId);
  }, [isSpinning]);

  const secondsLeft = Math.max(0, spinTimeLeftMs / 1000).toFixed(1);

  const statusBadgeText = isSpinning
    ? `ĐANG QUAY • ${secondsLeft}s`
    : isWon
      ? 'TRÚNG THƯỞNG'
      : allPrizesCompleted
        ? 'HOÀN TẤT'
        : 'SẴN SÀNG';

  const statusBadgeClasses = isSpinning
    ? 'bg-amber-100 text-amber-800 border border-amber-200 tabular-nums'
    : isWon
      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
      : allPrizesCompleted
        ? 'bg-slate-900 text-amber-300 border border-slate-800'
        : 'bg-slate-200/75 text-slate-600 border border-slate-200';

  const displayName = displayedParticipant
    ? displayedParticipant.fullName
    : allPrizesCompleted
      ? '🔔 Ting ting! Giải thưởng đã tìm được chủ nhân!🔔'
      : '⏳ Người chơi đã sẵn sàng? Chờ nút BẮT ĐẦU!';

  const canStartDraw =
    !isSpinning && !isCurrentPrizeAlreadyWon && !allPrizesCompleted && remainingCount > 0;

  return (
    <section
      aria-label="Sân khấu quay số trúng thưởng"
      className="flex-1 flex flex-col w-full bg-white/95 backdrop-blur-sm rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden"
    >
      {/* Top Dark Navy & Gold Accent Strip */}
      <div
        className="h-[6px] w-full shrink-0"
        style={{
          background:
            'linear-gradient(90deg, #0B1730 0%, #926C15 20%, #DFAC26 50%, #926C15 80%, #0B1730 100%)',
        }}
      />

      {/* Full-Width Prize Category Selector Row with Deep-Navy & Gold Background */}
      <div
        className="px-6 sm:px-10 py-5 border-b border-[#DFAC26]/35 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shrink-0"
        style={{
          background:
            'linear-gradient(90deg, #0B1730 0%, #14274E 50%, #0B1730 100%)',
        }}
      >
        <div className="flex items-center gap-3 shrink-0">
          <span className="w-3 h-3 rounded-full bg-[#DFAC26] shrink-0" aria-hidden="true" />
          <span className="text-xs sm:text-sm font-extrabold tracking-[0.14em] text-[#F5D67B] uppercase">
            Hạng mục trao thưởng:
          </span>
        </div>

        <div
          className="flex flex-wrap items-center gap-2.5 sm:gap-3"
          role="tablist"
          aria-label="Chọn hạng mục giải thưởng"
        >
          {prizes.map((prize) => {
            const isSelected = prize.id === selectedPrizeId;
            const isDone = wonPrizeIds.has(prize.id);

            return (
              <button
                key={prize.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                disabled={isSpinning || isDone}
                onClick={() => onSelectPrize(prize.id)}
                className={`px-5 py-2 rounded-full text-sm sm:text-[15px] font-bold transition-all whitespace-nowrap shrink-0 inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-[#DFAC26] text-[#0B1730] shadow-md cursor-default'
                    : isDone
                      ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 cursor-not-allowed'
                      : 'bg-white/10 border border-white/20 text-white/90 hover:bg-white/20 hover:text-white cursor-pointer'
                }`}
              >
                {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                <span>{prize.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-Screen Main Stage Area with Refined Champagne Silk Backdrop */}
      <div className="relative flex-1 px-5 sm:px-10 py-10 sm:py-14 flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F0]">
        {/* Silk Texture Background Layer */}
        <img
          src="/src/assets/images/stage_silk_backdrop_1795143458051.jpg"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none select-none"
        />
        {/* Soft Radial Luminous Scrim for Crisp Contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.68)_0%,rgba(253,250,244,0.38)_100%)]"
        />

        {/* Active Prize Banner */}
        <div className="relative z-10 inline-flex items-center gap-3 px-6 sm:px-7 py-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#DFAC26] shadow-sm mb-8 sm:mb-10">
          <Award className="w-6 h-6 text-[#B47D09] shrink-0" />
          <span className="text-base sm:text-xl font-extrabold tracking-tight text-[#0B1730]">
            {activePrize.name}
          </span>
          <span className="text-[#B47D09] font-bold" aria-hidden="true">
            &mdash;
          </span>
          <span className="text-base sm:text-xl font-bold text-[#1E293B]">
            {activePrize.prizeTitle}
          </span>
        </div>

        {/* Spinning Ambient Spotlight Halo */}
        {isSpinning && (
          <div
            aria-hidden="true"
            className="animate-spin-spotlight absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[300px] rounded-full bg-[#DFAC26]/22 blur-3xl pointer-events-none z-0"
          />
        )}

        {/* Enlarged Full-Stage Digital Draw Display Box */}
        <div
          className={`relative z-10 w-full max-w-4xl rounded-3xl border px-6 sm:px-14 py-14 sm:py-20 text-center overflow-hidden backdrop-blur-md transition-all duration-150 ${
            isWon
              ? 'border-[#DFAC26] bg-white/95 ring-4 ring-[#DFAC26]/25 shadow-[0_18px_50px_-12px_rgba(223,172,38,0.35)]'
              : isSpinning
                ? 'border-[#DFAC26] bg-white/95 ring-4 ring-[#DFAC26]/25 shadow-[0_18px_50px_-12px_rgba(223,172,38,0.3)]'
                : 'border-[#DFAC26]/40 bg-white/92 shadow-[0_16px_45px_-12px_rgba(11,23,48,0.12)]'
          }`}
        >
          {/* Specular Light Sweep While Spinning */}
          {isSpinning && (
            <div
              aria-hidden="true"
              className="animate-spin-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#DFAC26]/22 to-transparent"
            />
          )}

          {/* Status Tag Top-Right */}
          <span
            className={`absolute top-5 right-5 px-3 py-1 rounded-md text-xs font-bold tracking-wider uppercase transition-colors ${statusBadgeClasses}`}
          >
            {statusBadgeText}
          </span>

          {/* Main Name Headline */}
          <div className="min-h-[84px] sm:min-h-[104px] flex items-center justify-center pt-3 relative">
            {isSpinning ? (
              <div
                aria-live="off"
                className="relative w-full flex items-center justify-center select-none overflow-hidden py-3"
              >
                {/* High-speed optical motion-blur afterimage layers */}
                <span
                  ref={ghostTopRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 text-center text-4xl sm:text-6xl lg:text-[64px] leading-tight font-extrabold tracking-tight text-[#0B1730]/45 -translate-y-3 blur-[3.5px] scale-y-110"
                />
                <span
                  ref={ghostBottomRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 text-center text-4xl sm:text-6xl lg:text-[64px] leading-tight font-extrabold tracking-tight text-[#0B1730]/45 translate-y-3 blur-[3.5px] scale-y-110"
                />
                <h2
                  ref={spinningNameRef}
                  className="relative text-4xl sm:text-6xl lg:text-[64px] leading-tight font-extrabold tracking-tight animate-spin-flutter text-[#0B1730]/85 blur-[2.5px] scale-y-110"
                />
              </div>
            ) : (
              <h2
                className={`text-4xl sm:text-6xl lg:text-[64px] leading-tight font-extrabold tracking-tight ${
                  isWon
                    ? 'text-[#0F172A] scale-[1.03] transition-transform duration-150'
                    : 'text-[#0F172A]'
                }`}
              >
                {displayName}
              </h2>
            )}
          </div>

          {/* 5s GPU Progress Bar */}
          {isSpinning && (
            <div className="absolute inset-x-0 bottom-0 h-2 bg-slate-200/70 overflow-hidden">
              <div
                className="h-full w-full bg-gradient-to-r from-[#DFAC26] via-[#F5D67B] to-[#DFAC26] animate-spin-progress"
                style={{ animationDuration: `${spinDurationMs}ms` }}
              />
            </div>
          )}
        </div>

        {/* Primary Action Button */}
        <div className="relative z-10 mt-9 sm:mt-11 flex flex-col items-center gap-2">
          {!isSpinning ? (
            allPrizesCompleted ? (
              <button
                type="button"
                onClick={onOpenSummaryModal}
                className="px-10 py-4 rounded-2xl bg-[#0B1730] hover:bg-slate-800 active:scale-[0.99] text-[#F5D67B] font-extrabold text-base sm:text-lg tracking-wide uppercase shadow-md transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500"
              >
                <Trophy className="w-5 h-5" />
                <span>Xem bảng tổng kết trúng thưởng</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onStartDraw}
                disabled={!canStartDraw}
                className="px-10 py-4 rounded-2xl bg-[#DFAC26] hover:bg-[#D19E1C] active:scale-[0.99] disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-[#0F172A] font-extrabold text-base sm:text-lg tracking-wide uppercase shadow-md transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-amber-500"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>
                  {isCurrentPrizeAlreadyWon ? 'Giải này đã có chủ' : 'Bắt đầu quay số'}
                </span>
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={onStopDraw}
              className="px-10 py-4 rounded-2xl bg-[#0F172A] hover:bg-slate-800 active:scale-[0.99] text-white font-extrabold text-base sm:text-lg tracking-wide uppercase shadow-md transition-all flex items-center gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-slate-900"
            >
              <Square className="w-5 h-5 fill-current" />
              <span>Dừng ngay</span>
            </button>
          )}

          {remainingCount === 0 && !allPrizesCompleted && (
            <p className="text-xs font-medium text-rose-600 mt-1">
              Không còn ứng viên hợp lệ trong hòm phiếu. Vui lòng kiểm tra cài đặt hoặc làm mới danh sách.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
