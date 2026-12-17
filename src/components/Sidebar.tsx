import React, { useMemo } from 'react';
import { Download, Star, Trash2, Trophy } from 'lucide-react';
import { PrizeTierId, SidebarProps } from '../types/luckyDraw';

const PRIZE_DISPLAY_ORDER: Record<PrizeTierId, number> = {
  special: 0,
  first: 1,
  second: 2,
  third: 3,
};

export const Sidebar: React.FC<SidebarProps> = ({
  winners,
  onExportCsv,
  onRevokeWinner,
}) => {
  const sortedWinners = useMemo(
    () =>
      [...winners].sort(
        (a, b) =>
          (PRIZE_DISPLAY_ORDER[a.prizeId] ?? 99) -
          (PRIZE_DISPLAY_ORDER[b.prizeId] ?? 99)
      ),
    [winners]
  );

  return (
    <section
      aria-label="Danh sách trúng thưởng"
      className="relative overflow-hidden bg-[#FAF7F0] rounded-2xl border border-[#DFAC26]/30 shadow-sm p-6 flex flex-col"
    >
      {/* Champagne Silk Background */}
      <img
        src="/src/assets/images/stage_silk_backdrop_1795143458051.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-75 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.86)_0%,rgba(253,250,244,0.72)_100%)]"
      />

      {/* Card Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200/70">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 flex items-center justify-center shrink-0">
            <Star className="w-5 h-5 text-amber-600 fill-amber-500/20" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Danh Sách Trúng Thưởng</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lịch sử kết quả được ghi nhận theo thời gian thực
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          disabled={winners.length === 0}
          className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white/90 text-slate-700 hover:bg-white hover:border-slate-300 disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
        >
          <Download className="w-3.5 h-3.5 text-slate-500" />
          <span>Xuất kết quả</span>
        </button>
      </div>

      {/* Winners Table */}
      <div className="relative z-10 mt-2 overflow-x-auto flex-1">
        {sortedWinners.length === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-white/90 border border-slate-200/70 flex items-center justify-center text-slate-400 mb-3 shadow-2xs">
              <Trophy className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Chưa có kết quả trúng thưởng nào
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-xs">
              Chọn hạng mục giải thưởng phía trên và nhấn &ldquo;Bắt đầu quay số&rdquo; để tìm người may mắn.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <th className="py-3 pr-3 w-14">STT</th>
                <th className="py-3 px-2 w-40">Giải thưởng</th>
                <th className="py-3 px-2">Họ và tên</th>
                <th className="py-3 pl-2 w-10 text-right">
                  <span className="sr-only">Hành động</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 text-[13px]">
              {sortedWinners.map((winner, index) => {
                const stt = String(index + 1).padStart(2, '0');
                const prizeBadgeClassMap: Record<string, string> = {
                  special:
                    'bg-gradient-to-r from-[#DFAC26] to-[#F3CA52] text-[#0B1730] border border-[#C69312]',
                  first: 'bg-[#0F172A] text-[#FDE68A] border border-[#0F172A]',
                  second:
                    'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80',
                  third: 'bg-sky-100/90 text-sky-800 border border-sky-200/80',
                };
                const badgeClass =
                  prizeBadgeClassMap[winner.prizeId] ??
                  'bg-slate-100 text-slate-800 border border-slate-200';

                return (
                  <tr
                    key={winner.id}
                    className="group hover:bg-white/70 transition-colors"
                  >
                    <td className="py-3.5 pr-3 font-mono text-xs text-slate-500 tabular-nums">
                      {stt}
                    </td>
                    <td className="py-3.5 px-2">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap ${badgeClass}`}
                      >
                        {winner.prizeName}
                      </span>
                    </td>
                    <td className="py-3.5 px-2 font-semibold text-slate-900">
                      {winner.participantName}
                    </td>
                    <td className="py-3.5 pl-2 text-right">
                      <button
                        type="button"
                        onClick={() => onRevokeWinner(winner.id)}
                        title="Hủy kết quả này (ví dụ: vắng mặt)"
                        aria-label={`Hủy kết quả của ${winner.participantName}`}
                        className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
