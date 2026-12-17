import React, { useEffect, useState } from 'react';
import { Check, FileSpreadsheet, SlidersVertical, X } from 'lucide-react';
import { PropertiesProps } from '../types/luckyDraw';
import { formatParticipantsToLines } from '../utils/parser';

export const Properties: React.FC<PropertiesProps> = ({
  participants,
  settings,
  isSpinning,
  onUpdateSettings,
  onSaveBulkParticipants,
  onImportExcelFile,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraftText(formatParticipantsToLines(participants));
    }
  }, [participants, isEditing]);

  const handleOpenEdit = () => {
    setDraftText(formatParticipantsToLines(participants));
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setFeedback(null);
  };

  const handleSave = () => {
    const result = onSaveBulkParticipants(draftText);
    if (result.error) {
      setFeedback({ type: 'error', text: result.error });
      return;
    }
    setIsEditing(false);
    setFeedback({
      type: 'success',
      text: 'Đã cập nhật danh sách tham gia thành công.',
    });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsImporting(true);
    setFeedback(null);

    const result = await onImportExcelFile(file);
    setIsImporting(false);

    if (result.error) {
      setFeedback({ type: 'error', text: result.error });
      return;
    }

    setIsEditing(false);
    setFeedback({
      type: 'success',
      text: `Đã import thành công dữ liệu từ file "${file.name}".`,
    });
    setTimeout(() => setFeedback(null), 4500);
  };

  const previewLines = participants.slice(0, 4);

  return (
    <section
      aria-label="Cài đặt danh sách"
      className="relative overflow-hidden bg-[#FAF7F0] rounded-2xl border border-[#DFAC26]/30 shadow-sm p-6 flex flex-col justify-between"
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

      <div className="relative z-10">
        {/* Card Header */}
        <div className="flex items-center gap-3.5 pb-5 border-b border-slate-200/70">
          <div className="w-10 h-10 rounded-xl bg-white/90 border border-slate-200/80 flex items-center justify-center shrink-0">
            <SlidersVertical className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Cài Đặt Danh Sách</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Quản trị dữ liệu hòm phiếu &amp; cơ chế loại trừ
            </p>
          </div>
        </div>

        {/* Rules Checkboxes */}
        <div className="mt-5 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={settings.excludePreviousWinners}
              disabled={isSpinning}
              onChange={(e) =>
                onUpdateSettings({ excludePreviousWinners: e.target.checked })
              }
              className="w-4 h-4 rounded border-slate-300 text-[#0F172A] accent-[#1E40AF] cursor-pointer"
            />
            <span className="text-[13px] text-slate-700 group-hover:text-slate-900 font-medium">
              Loại trừ người đã trúng giải khỏi các lượt sau
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer select-none group">
            <input
              type="checkbox"
              checked={settings.autoShowWinnerModal}
              onChange={(e) =>
                onUpdateSettings({ autoShowWinnerModal: e.target.checked })
              }
              className="w-4 h-4 rounded border-slate-300 text-[#0F172A] accent-[#1E40AF] cursor-pointer"
            />
            <span className="text-[13px] text-slate-700 group-hover:text-slate-900 font-medium">
              Tự động bật thông báo vinh danh khi dừng quay
            </span>
          </label>
        </div>

        {/* Quick Import Preview / Editor */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              Danh sách tham gia (Mỗi dòng 1 tên):
            </span>

            {!isEditing ? (
              <div className="flex items-center gap-3">
                <label
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50/95 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors ${
                    isSpinning || isImporting ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{isImporting ? 'Đang đọc...' : 'Import Excel'}</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.txt"
                    disabled={isSpinning || isImporting}
                    onChange={handleExcelUpload}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={handleOpenEdit}
                  className="text-xs font-bold text-[#1E3A8A] hover:text-[#0F172A] disabled:opacity-50 cursor-pointer transition-colors whitespace-nowrap"
                >
                  Chỉnh sửa
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer inline-flex items-center gap-1">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Chọn Excel</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.txt"
                    disabled={isSpinning || isImporting}
                    onChange={handleExcelUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer inline-flex items-center gap-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hủy</span>
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-2.5 py-1 rounded-md bg-[#0F172A] text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer inline-flex items-center gap-1"
                >
                  <Check className="w-3 h-3" />
                  <span>Lưu</span>
                </button>
              </div>
            )}
          </div>

          {!isEditing ? (
            <div className="rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/80 p-3.5 font-mono text-[11.5px] leading-relaxed text-slate-600 overflow-x-auto">
              {previewLines.length > 0 ? (
                previewLines.map((p) => (
                  <div key={p.id} className="whitespace-nowrap">
                    {p.fullName}
                  </div>
                ))
              ) : (
                <div className="text-slate-400 italic">Chưa có dữ liệu người tham gia</div>
              )}
            </div>
          ) : (
            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={6}
              placeholder={'Phạm Hoàng Thi\nTrần Thị Mỹ Yến'}
              className="w-full rounded-xl bg-white/95 border border-slate-300 focus:border-[#0F172A] focus:ring-2 focus:ring-slate-900/10 p-3 font-mono text-xs leading-relaxed text-slate-800 outline-none resize-y"
            />
          )}

          {feedback && (
            <p
              className={`mt-2 text-xs font-medium ${
                feedback.type === 'error' ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {feedback.text}
            </p>
          )}
        </div>
      </div>

      {/* Bottom Sync Footer */}
      <div className="relative z-10 mt-5 pt-3.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-slate-500">
          Hỗ trợ: Excel (.xlsx, .xls) / CSV / Text
        </span>
        <span className="text-emerald-600 font-semibold inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
          <span>Đồng bộ tự động</span>
        </span>
      </div>
    </section>
  );
};
