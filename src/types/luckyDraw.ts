export type PrizeTierId = 'special' | 'first' | 'second' | 'third';

export type DrawStatus = 'idle' | 'spinning' | 'won';

export interface Participant {
  id: string;
  fullName: string;
}

export interface PrizeTier {
  id: PrizeTierId;
  name: string;
  prizeTitle: string;
  badgeStyle: 'navy' | 'amber';
  quota: number;
}

export interface WinnerRecord {
  id: string;
  prizeId: PrizeTierId;
  prizeName: string;
  prizeBadgeStyle: 'navy' | 'amber';
  participantId: string;
  participantName: string;
  wonAt: string;
}

export interface DrawSettings {
  excludePreviousWinners: boolean;
  autoShowWinnerModal: boolean;
  soundEnabled: boolean;
}

export interface ToolbarProps {
  soundEnabled: boolean;
  isSpinning: boolean;
  onToggleSound: () => void;
  onRequestReset: () => void;
  onOpenParticipantModal: () => void;
}

export interface CanvasProps {
  prizes: PrizeTier[];
  selectedPrizeId: PrizeTierId;
  wonPrizeIds: Set<PrizeTierId>;
  onSelectPrize: (prizeId: PrizeTierId) => void;
  drawStatus: DrawStatus;
  displayedParticipant: Participant | null;
  eligibleParticipants: Participant[];
  remainingCount: number;
  spinTimeLeftMs: number;
  spinDurationMs: number;
  onStartDraw: () => void;
  onStopDraw: () => void;
  onOpenSummaryModal: () => void;
}

export interface SidebarProps {
  winners: WinnerRecord[];
  onExportCsv: () => void;
  onRevokeWinner: (winnerId: string) => void;
}

export interface PropertiesProps {
  participants: Participant[];
  settings: DrawSettings;
  isSpinning: boolean;
  onUpdateSettings: (partial: Partial<DrawSettings>) => void;
  onSaveBulkParticipants: (rawText: string) => { addedCount: number; error?: string };
  onImportExcelFile: (file: File) => Promise<{ addedCount: number; error?: string }>;
}

export interface WinnerModalProps {
  winner: WinnerRecord | null;
  prizeTitle: string;
  onClose: () => void;
  onRevokeAndRedraw: (winnerId: string) => void;
}

export interface ParticipantModalProps {
  isOpen: boolean;
  participants: Participant[];
  winnerIds: Set<string>;
  isSpinning: boolean;
  onClose: () => void;
  onAddParticipant: (participant: Omit<Participant, 'id'>) => void;
  onDeleteParticipant: (id: string) => void;
  onSaveBulkParticipants: (rawText: string) => { addedCount: number; error?: string };
  onImportExcelFile: (file: File) => Promise<{ addedCount: number; error?: string }>;
}
