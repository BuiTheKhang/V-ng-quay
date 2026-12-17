import { DrawSettings, Participant, PrizeTier, WinnerRecord } from '../types/luckyDraw';

export const PRIZE_TIERS: PrizeTier[] = [
  {
    id: 'special',
    name: 'Giải Đặc Biệt',
    prizeTitle: '01 Xe Máy Honda SH 160i',
    badgeStyle: 'navy',
    quota: 1,
  },
  {
    id: 'first',
    name: 'Giải Nhất',
    prizeTitle: '01 iPhone 16 Pro Max 256GB',
    badgeStyle: 'navy',
    quota: 1,
  },
  {
    id: 'second',
    name: 'Giải Nhì',
    prizeTitle: '02 Apple Watch Series 10',
    badgeStyle: 'amber',
    quota: 2,
  },
  {
    id: 'third',
    name: 'Giải Ba',
    prizeTitle: '03 Tai Nghe AirPods Pro 2',
    badgeStyle: 'navy',
    quota: 3,
  },
];

export const DEFAULT_SETTINGS: DrawSettings = {
  excludePreviousWinners: true,
  autoShowWinnerModal: true,
  soundEnabled: true,
};

const PARTICIPANT_NAMES = [
  'Phạm Hoàng Thi',
  'Trần Thị Mỹ Yến',
  'Nguyễn Thị Phương Thảo',
  'Phan Thanh Bảo Nguyệt',
  'Dương Phương Uyên',
  'Phạm Thị Thu Thảo',
  'Phạm Hồng Nguyên Hảo',
  'Huỳnh Thị Yến Nhi',
  'Huỳnh Thị Kim Yến',
  'Bùi Thế Khang',
  'Nguyễn Giang Ngọc Anh',
  'Phan Nguyễn Tường Vy',
  'Nguyễn Ngọc Anh Quân',
  'Thái Sơn',
  'Nguyễn Vũ Phi Lâm',
  'Phạm Sơn Trúc',
  'Nguyễn Cơ Thạch',
  'Nguyễn Hoàng Bửu',
  'Nguyễn Hoàng Vũ',
  'Nguyễn Quang Bình',
  'Nguyễn Duy Thanh',
  'Hồ Xuân Lưỡng',
  'Nguyễn Thành An',
  'Tống Thới Duy Quang',
  'Lê Hồ Thanh Vy',
  'Phạm Lê Phương Linh',
  'Lê Minh Ý',
  'Dương Hồng Phúc',
  'Nguyễn Quang Sơn',
  'Thái Hoàng Tâm',
];

export const INITIAL_PARTICIPANTS: Participant[] = PARTICIPANT_NAMES.map((fullName, idx) => ({
  id: `p-${idx + 1}`,
  fullName,
}));

export const INITIAL_WINNERS: WinnerRecord[] = [];
