import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, SlidersVertical, Star } from 'lucide-react';
import { AllWinnersModal } from './components/AllWinnersModal';
import { Canvas } from './components/Canvas';
import { FireworksCanvas } from './components/FireworksCanvas';
import { ParticipantModal } from './components/ParticipantModal';
import { Properties } from './components/Properties';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { Sidebar } from './components/Sidebar';
import { Toolbar } from './components/Toolbar';
import { WinnerModal } from './components/WinnerModal';
import {
  DEFAULT_SETTINGS,
  INITIAL_PARTICIPANTS,
  INITIAL_WINNERS,
  PRIZE_TIERS,
} from './data/initialData';
import {
  DrawSettings,
  DrawStatus,
  Participant,
  PrizeTierId,
  WinnerRecord,
} from './types/luckyDraw';
import { parseBulkParticipants, parseExcelOrTextFile } from './utils/parser';
import { soundEngine } from './utils/sound';

const SPIN_DURATION_MS = 5000;

// Draw sequence goes in reverse: Giải Ba -> Giải Nhì -> Giải Nhất -> Giải Đặc Biệt
const DRAW_ORDER: PrizeTierId[] = ['third', 'second', 'first', 'special'];

const STORAGE_KEYS = {
  participants: 'usb_lucky_draw_participants_v6',
  winners: 'usb_lucky_draw_winners_v6',
  settings: 'usb_lucky_draw_settings_v6',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function getSecureRandomIndex(length: number): number {
  if (length <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % length;
  }
  return Math.floor(Math.random() * length);
}

function getNextAvailablePrize(wonSet: Set<PrizeTierId>): PrizeTierId | null {
  return DRAW_ORDER.find((id) => !wonSet.has(id)) ?? null;
}

export default function App() {
  const [participants, setParticipants] = useState<Participant[]>(() =>
    loadFromStorage<Participant[]>(STORAGE_KEYS.participants, INITIAL_PARTICIPANTS)
  );
  const [winners, setWinners] = useState<WinnerRecord[]>(() =>
    loadFromStorage<WinnerRecord[]>(STORAGE_KEYS.winners, INITIAL_WINNERS)
  );
  const [settings, setSettings] = useState<DrawSettings>(() =>
    loadFromStorage<DrawSettings>(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  const [selectedPrizeId, setSelectedPrizeId] = useState<PrizeTierId>(() => {
    const storedWinners = loadFromStorage<WinnerRecord[]>(STORAGE_KEYS.winners, INITIAL_WINNERS);
    const initialWonSet = new Set(storedWinners.map((w) => w.prizeId));
    return getNextAvailablePrize(initialWonSet) ?? 'third';
  });

  const [drawStatus, setDrawStatus] = useState<DrawStatus>('idle');
  const [displayedParticipant, setDisplayedParticipant] = useState<Participant | null>(null);
  const [spinTimeLeftMs, setSpinTimeLeftMs] = useState<number>(SPIN_DURATION_MS);

  const [latestWinnerModal, setLatestWinnerModal] = useState<WinnerRecord | null>(null);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isParticipantModalOpen, setIsParticipantModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  // Hover-to-reveal state for Danh Sách Trúng Thưởng & Cài Đặt Danh Sách
  const [isDockHovered, setIsDockHovered] = useState(false);
  const [isDockFocused, setIsDockFocused] = useState(false);
  const dockLeaveTimeoutRef = useRef<number | null>(null);

  const spinTimeoutRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const modalTimeoutRef = useRef<number | null>(null);
  const autoAdvanceTimeoutRef = useRef<number | null>(null);
  const spinStartTimeRef = useRef<number>(0);
  const soundEnabledRef = useRef<boolean>(settings.soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = settings.soundEnabled;
  }, [settings.soundEnabled]);

  // Persist changes automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.participants, JSON.stringify(participants));
    } catch {
      // Ignore quota errors
    }
  }, [participants]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.winners, JSON.stringify(winners));
    } catch {
      // Ignore quota errors
    }
  }, [winners]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  const clearAllTimers = useCallback(() => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (modalTimeoutRef.current !== null) {
      window.clearTimeout(modalTimeoutRef.current);
      modalTimeoutRef.current = null;
    }
    if (autoAdvanceTimeoutRef.current !== null) {
      window.clearTimeout(autoAdvanceTimeoutRef.current);
      autoAdvanceTimeoutRef.current = null;
    }
    soundEngine.stopSpinMusic();
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (dockLeaveTimeoutRef.current !== null) {
        window.clearTimeout(dockLeaveTimeoutRef.current);
      }
    };
  }, [clearAllTimers]);

  const winnerParticipantIds = useMemo(
    () => new Set(winners.map((w) => w.participantId)),
    [winners]
  );

  const wonPrizeIds = useMemo(
    () => new Set<PrizeTierId>(winners.map((w) => w.prizeId)),
    [winners]
  );

  const eligibleParticipants = useMemo(() => {
    if (!settings.excludePreviousWinners) {
      return participants;
    }
    return participants.filter((p) => !winnerParticipantIds.has(p.id));
  }, [participants, winnerParticipantIds, settings.excludePreviousWinners]);

  const advanceToNextPrize = useCallback((updatedWonSet: Set<PrizeTierId>) => {
    const nextPrize = getNextAvailablePrize(updatedWonSet);
    if (nextPrize) {
      setSelectedPrizeId(nextPrize);
      setDisplayedParticipant(null);
      setDrawStatus('idle');
    } else {
      setDisplayedParticipant(null);
      setDrawStatus('idle');
      setIsSummaryModalOpen(true);
    }
  }, []);

  const stopAndPickWinner = useCallback(() => {
    if (spinTimeoutRef.current !== null) {
      window.clearTimeout(spinTimeoutRef.current);
      spinTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    soundEngine.stopSpinMusic();

    const pool = eligibleParticipants;
    if (pool.length === 0 || wonPrizeIds.has(selectedPrizeId)) {
      setDrawStatus('idle');
      setSpinTimeLeftMs(SPIN_DURATION_MS);
      return;
    }

    const chosenWinner = pool[getSecureRandomIndex(pool.length)];
    const prize = PRIZE_TIERS.find((p) => p.id === selectedPrizeId) ?? PRIZE_TIERS[0];

    setDisplayedParticipant(chosenWinner);
    setSpinTimeLeftMs(0);
    setDrawStatus('won');

    if (soundEnabledRef.current) {
      soundEngine.playFanfare();
    }

    const newWinner: WinnerRecord = {
      id: `win-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      prizeId: prize.id,
      prizeName: prize.name,
      prizeBadgeStyle: prize.badgeStyle,
      participantId: chosenWinner.id,
      participantName: chosenWinner.fullName,
      wonAt: new Date().toISOString(),
    };

    const nextWinnersList = [...winners, newWinner];
    setWinners(nextWinnersList);

    const updatedWonSet = new Set<PrizeTierId>(nextWinnersList.map((w) => w.prizeId));

    if (settings.autoShowWinnerModal) {
      setLatestWinnerModal(newWinner);
    } else {
      autoAdvanceTimeoutRef.current = window.setTimeout(() => {
        advanceToNextPrize(updatedWonSet);
      }, 1400);
    }
  }, [
    advanceToNextPrize,
    eligibleParticipants,
    selectedPrizeId,
    settings.autoShowWinnerModal,
    winners,
    wonPrizeIds,
  ]);

  const handleStartDraw = useCallback(() => {
    if (drawStatus === 'spinning') return;
    if (eligibleParticipants.length === 0) return;
    if (wonPrizeIds.has(selectedPrizeId)) return;

    clearAllTimers();
    setLatestWinnerModal(null);
    setIsSummaryModalOpen(false);
    setIsDockHovered(false);
    setDisplayedParticipant(null);
    setDrawStatus('spinning');
    setSpinTimeLeftMs(SPIN_DURATION_MS);

    const startTime = performance.now();
    spinStartTimeRef.current = startTime;

    if (soundEnabledRef.current) {
      soundEngine.startSpinMusic();
    }

    // Update countdown badge at 10Hz so <App /> stays lightweight while Canvas runs the 60/120fps slot reel
    countdownIntervalRef.current = window.setInterval(() => {
      const elapsed = performance.now() - spinStartTimeRef.current;
      const remaining = Math.max(0, SPIN_DURATION_MS - elapsed);
      setSpinTimeLeftMs(remaining);
    }, 100);

    spinTimeoutRef.current = window.setTimeout(() => {
      stopAndPickWinner();
    }, SPIN_DURATION_MS);
  }, [
    clearAllTimers,
    drawStatus,
    eligibleParticipants.length,
    selectedPrizeId,
    stopAndPickWinner,
    wonPrizeIds,
  ]);

  const handleStopDraw = useCallback(() => {
    if (drawStatus !== 'spinning') return;
    stopAndPickWinner();
  }, [drawStatus, stopAndPickWinner]);

  const handleToggleSound = useCallback(() => {
    setSettings((prev) => {
      const nextSound = !prev.soundEnabled;
      if (!nextSound) {
        soundEngine.stopSpinMusic();
      } else if (drawStatus === 'spinning') {
        soundEngine.startSpinMusic();
      }
      return { ...prev, soundEnabled: nextSound };
    });
  }, [drawStatus]);

  const handleUpdateSettings = useCallback((partial: Partial<DrawSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleSaveBulkParticipants = useCallback(
    (rawText: string): { addedCount: number; error?: string } => {
      const parsed = parseBulkParticipants(rawText);
      if (parsed.error) {
        return { addedCount: 0, error: parsed.error };
      }
      setParticipants(parsed.participants);
      setDisplayedParticipant(null);
      setDrawStatus('idle');
      return { addedCount: parsed.participants.length };
    },
    []
  );

  const handleImportExcelFile = useCallback(
    async (file: File): Promise<{ addedCount: number; error?: string }> => {
      const parsed = await parseExcelOrTextFile(file);
      if (parsed.error) {
        return { addedCount: 0, error: parsed.error };
      }
      setParticipants(parsed.participants);
      setDisplayedParticipant(null);
      setDrawStatus('idle');
      return { addedCount: parsed.participants.length };
    },
    []
  );

  const handleAddParticipant = useCallback((input: Omit<Participant, 'id'>) => {
    setParticipants((prev) => [
      ...prev,
      {
        id: `p-add-${Date.now()}`,
        ...input,
      },
    ]);
  }, []);

  const handleDeleteParticipant = useCallback((id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleRevokeWinner = useCallback((winnerId: string) => {
    setWinners((prev) => {
      const target = prev.find((w) => w.id === winnerId);
      const next = prev.filter((w) => w.id !== winnerId);
      if (target) {
        setSelectedPrizeId(target.prizeId);
      }
      return next;
    });
    setLatestWinnerModal((prev) => (prev?.id === winnerId ? null : prev));
    setIsSummaryModalOpen(false);
    setDisplayedParticipant(null);
    setDrawStatus('idle');
  }, []);

  const handleCloseWinnerModal = useCallback(() => {
    setLatestWinnerModal(null);
    advanceToNextPrize(wonPrizeIds);
  }, [advanceToNextPrize, wonPrizeIds]);

  const handleClearWinnersOnly = useCallback(() => {
    clearAllTimers();
    setWinners([]);
    setSelectedPrizeId('third');
    setDisplayedParticipant(null);
    setDrawStatus('idle');
    setSpinTimeLeftMs(SPIN_DURATION_MS);
    setLatestWinnerModal(null);
    setIsSummaryModalOpen(false);
  }, [clearAllTimers]);

  const handleRestoreDefaults = useCallback(() => {
    clearAllTimers();
    setParticipants(INITIAL_PARTICIPANTS);
    setWinners(INITIAL_WINNERS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedPrizeId('third');
    setDisplayedParticipant(null);
    setDrawStatus('idle');
    setSpinTimeLeftMs(SPIN_DURATION_MS);
    setLatestWinnerModal(null);
    setIsSummaryModalOpen(false);
  }, [clearAllTimers]);

  const handleExportCsv = useCallback(() => {
    if (winners.length === 0) return;

    const prizeRank = new Map<PrizeTierId, number>(
      PRIZE_TIERS.map((p, idx) => [p.id, idx])
    );
    const orderedWinners = [...winners].sort(
      (a, b) => (prizeRank.get(a.prizeId) ?? 99) - (prizeRank.get(b.prizeId) ?? 99)
    );

    const header = ['STT', 'Giải thưởng', 'Họ và tên', 'Thời gian ghi nhận'];
    const rows = orderedWinners.map((w, idx) => [
      String(idx + 1).padStart(2, '0'),
      w.prizeName,
      w.participantName,
      new Date(w.wonAt).toLocaleString('vi-VN'),
    ]);

    const csvContent =
      '\uFEFF' +
      [header, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ket-qua-boc-tham-us-buildings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [winners]);

  const handleDockMouseEnter = () => {
    if (dockLeaveTimeoutRef.current !== null) {
      window.clearTimeout(dockLeaveTimeoutRef.current);
      dockLeaveTimeoutRef.current = null;
    }
    setIsDockHovered(true);
  };

  const handleDockMouseLeave = () => {
    if (dockLeaveTimeoutRef.current !== null) {
      window.clearTimeout(dockLeaveTimeoutRef.current);
    }
    dockLeaveTimeoutRef.current = window.setTimeout(() => {
      setIsDockHovered(false);
    }, 160);
  };

  const isSpinning = drawStatus === 'spinning';
  const isDockOpen = isDockHovered || isDockFocused;
  const modalPrizeTitle =
    PRIZE_TIERS.find((p) => p.id === latestWinnerModal?.prizeId)?.prizeTitle ?? '';

  return (
    <div className="relative min-h-screen flex flex-col text-[#0F172A]">
      {/* Subtle Luxury Architectural Background Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none bg-[#FAF8F4]"
      >
        <img
          src="/src/assets/images/luxury_gala_backdrop_1795140912921.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/45 via-[#FAF8F4]/30 to-white/60" />
      </div>

      {/* Top Toolbar */}
      <Toolbar
        soundEnabled={settings.soundEnabled}
        isSpinning={isSpinning}
        onToggleSound={handleToggleSound}
        onRequestReset={() => setIsResetModalOpen(true)}
        onOpenParticipantModal={() => setIsParticipantModalOpen(true)}
      />

      {/* Full-Screen Main Stage Container */}
      <main className="flex-1 w-full flex flex-col px-3 sm:px-6 pt-4 pb-14">
        <Canvas
          prizes={PRIZE_TIERS}
          selectedPrizeId={selectedPrizeId}
          wonPrizeIds={wonPrizeIds}
          onSelectPrize={(id) => {
            if (wonPrizeIds.has(id)) return;
            if (autoAdvanceTimeoutRef.current !== null) {
              window.clearTimeout(autoAdvanceTimeoutRef.current);
              autoAdvanceTimeoutRef.current = null;
            }
            setSelectedPrizeId(id);
            if (drawStatus === 'won') {
              setDrawStatus('idle');
              setDisplayedParticipant(null);
            }
          }}
          drawStatus={drawStatus}
          displayedParticipant={displayedParticipant}
          eligibleParticipants={eligibleParticipants}
          remainingCount={eligibleParticipants.length}
          spinTimeLeftMs={spinTimeLeftMs}
          spinDurationMs={SPIN_DURATION_MS}
          onStartDraw={handleStartDraw}
          onStopDraw={handleStopDraw}
          onOpenSummaryModal={() => setIsSummaryModalOpen(true)}
        />
      </main>

      {/* Bottom Hover-to-Reveal Dock for Danh Sách Trúng Thưởng & Cài Đặt Danh Sách */}
      <div
        onMouseEnter={handleDockMouseEnter}
        onMouseLeave={handleDockMouseLeave}
        onFocusCapture={() => setIsDockFocused(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setIsDockFocused(false);
          }
        }}
        className="fixed bottom-0 inset-x-0 z-40"
      >
        {/* Expandable Drawer Panel */}
        <div
          className={`transition-all duration-200 ease-out origin-bottom ${
            isDockOpen
              ? 'opacity-100 translate-y-0 pointer-events-auto'
              : 'opacity-0 translate-y-6 pointer-events-none h-0 overflow-hidden'
          }`}
        >
          <div className="bg-white/90 backdrop-blur-lg border-t border-[#DFAC26]/40 shadow-[0_-20px_50px_-15px_rgba(11,23,48,0.2)] max-h-[72vh] overflow-y-auto">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                <div className="lg:col-span-7 flex flex-col [&>section]:flex-1">
                  <Sidebar
                    winners={winners}
                    onExportCsv={handleExportCsv}
                    onRevokeWinner={handleRevokeWinner}
                  />
                </div>

                <div className="lg:col-span-5 flex flex-col [&>section]:flex-1">
                  <Properties
                    participants={participants}
                    settings={settings}
                    isSpinning={isSpinning}
                    onUpdateSettings={handleUpdateSettings}
                    onSaveBulkParticipants={handleSaveBulkParticipants}
                    onImportExcelFile={handleImportExcelFile}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Bottom Hover Trigger Bar */}
        <div
          onClick={() => setIsDockHovered((prev) => !prev)}
          role="button"
          tabIndex={0}
          aria-expanded={isDockOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsDockHovered((prev) => !prev);
            }
          }}
          className="bg-white/85 backdrop-blur-md border-t border-slate-200/90 px-4 sm:px-6 h-10 flex items-center justify-center gap-6 text-xs font-semibold text-slate-600 hover:text-[#0B1730] cursor-pointer select-none transition-colors"
        >
          <span className="inline-flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-amber-600" />
            <span>Danh Sách Trúng Thưởng</span>
          </span>

          <span className="text-slate-300" aria-hidden="true">
            •
          </span>

          <span className="inline-flex items-center gap-1.5">
            <SlidersVertical className="w-3.5 h-3.5 text-slate-500" />
            <span>Cài Đặt Danh Sách</span>
          </span>

          <span className="text-slate-400 inline-flex items-center">
            {isDockOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </span>
        </div>
      </div>

      {/* Celebratory Fireworks Overlay when winner or full summary is shown */}
      <FireworksCanvas
        active={Boolean(latestWinnerModal) || isSummaryModalOpen || drawStatus === 'won'}
        loop={Boolean(latestWinnerModal) || isSummaryModalOpen}
      />

      {/* Winner Celebration Modal */}
      <WinnerModal
        winner={latestWinnerModal}
        prizeTitle={modalPrizeTitle}
        onClose={handleCloseWinnerModal}
        onRevokeAndRedraw={handleRevokeWinner}
      />

      {/* Full Summary Modal after all prizes have been drawn */}
      <AllWinnersModal
        isOpen={isSummaryModalOpen}
        prizes={PRIZE_TIERS}
        winners={winners}
        onClose={() => setIsSummaryModalOpen(false)}
        onExportCsv={handleExportCsv}
      />

      {/* Participant Directory Modal */}
      <ParticipantModal
        isOpen={isParticipantModalOpen}
        participants={participants}
        winnerIds={winnerParticipantIds}
        isSpinning={isSpinning}
        onClose={() => setIsParticipantModalOpen(false)}
        onAddParticipant={handleAddParticipant}
        onDeleteParticipant={handleDeleteParticipant}
        onSaveBulkParticipants={handleSaveBulkParticipants}
        onImportExcelFile={handleImportExcelFile}
      />

      {/* Reset Session Confirmation Modal */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onClearWinnersOnly={handleClearWinnersOnly}
        onRestoreDefaults={handleRestoreDefaults}
      />
    </div>
  );
}
