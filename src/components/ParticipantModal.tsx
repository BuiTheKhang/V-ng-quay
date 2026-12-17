import React, { useEffect, useMemo, useState } from 'react';
import { FileSpreadsheet, Plus, Search, Trash2, Users, X } from 'lucide-react';
import { ParticipantModalProps } from '../types/luckyDraw';

type FilterTab = 'all' | 'remaining' | 'won';

export const ParticipantModal: React.FC<ParticipantModalProps> = ({
  isOpen,
  participants,
  winnerIds,
  isSpinning,
  onClose,
  onAddParticipant,
  onDeleteParticipant,
  onImportExcelFile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [newName, setNewName] = useState('');
  const [formError, setFormError] = useState('');
  const [importMessage, setImportMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredParticipants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return participants.filter((p) => {
      const isWinner = winnerIds.has(p.id);
      if (filterTab === 'remaining' && isWinner) return false;
      if (filterTab === 'won' && !isWinner) return false;

      if (!q) return true;
      return p.fullName.toLowerCase().includes(q);
    });
  }, [participants, winnerIds, searchQuery, filterTab]);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();

    if (!trimmedName) {
      setFormError('Vui lòng nhập họ và tên.');
      return;
    }

    onAddParticipant({
      fullName: trimmedName,
    });

    setNewName('');
    setFormError('');
  };

  const handleExcelFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setIsImporting(true);
    setImportMessage(null);
    const result = await onImportExcelFile(file);
    setIsImporting(false);

    if (result.error) {
      setImportMessage({ type: 'error', text: result.error });
    } else {
      setImportMessage({
        type: 'success',
        text: `Đã import thành công ${result.addedCount} người từ "${file.name}".`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="participant-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 id="participant-modal-title" className="text-base font-bold text-[#0F172A]">
                Danh Sách Tham Gia Quay Số
              </h2>
              <p className="text-xs text-slate-500">
                Quản lý, tìm kiếm và nhập danh sách tham gia
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              className={`h-8 px-3 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isSpinning || isImporting ? 'opacity-50 pointer-events-none' : 'cursor-pointer'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>{isImporting ? 'Đang nhập...' : 'Import Excel'}</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv,.txt"
                disabled={isSpinning || isImporting}
                onChange={handleExcelFileChange}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng danh sách"
              className="w-8 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Add Participant Inline Form */}
        <form
          onSubmit={handleAddSubmit}
          className="px-6 py-3.5 bg-slate-50/70 border-b border-slate-200/80"
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Nhập họ và tên người tham gia..."
              disabled={isSpinning}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:border-[#0F172A] outline-none"
            />
            <button
              type="submit"
              disabled={isSpinning}
              className="px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm ứng viên</span>
            </button>
          </div>
          {formError && <p className="text-xs text-rose-600 font-medium mt-2">{formError}</p>}
          {importMessage && (
            <p
              className={`text-xs font-medium mt-2 ${
                importMessage.type === 'error' ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {importMessage.text}
            </p>
          )}
        </form>

        {/* Search & Filter Bar */}
        <div className="px-6 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo họ và tên..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:border-[#0F172A] outline-none"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'remaining', label: 'Còn lại' },
                { id: 'won', label: 'Đã trúng' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Participant Table */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {filteredParticipants.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Không tìm thấy người tham gia nào khớp với bộ lọc hiện tại.
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white border-b border-slate-100 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 pr-3 w-14">STT</th>
                  <th className="py-2.5 px-2">Họ và tên</th>
                  <th className="py-2.5 px-2 w-28">Trạng thái</th>
                  <th className="py-2.5 pl-2 w-10 text-right">
                    <span className="sr-only">Xóa</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[13px]">
                {filteredParticipants.map((p, idx) => {
                  const hasWon = winnerIds.has(p.id);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 pr-3 font-mono text-xs text-slate-400 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-2 font-semibold text-slate-800">{p.fullName}</td>
                      <td className="py-2.5 px-2">
                        {hasWon ? (
                          <span className="inline-block px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">
                            Đã trúng
                          </span>
                        ) : (
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px] font-semibold">
                            Hợp lệ
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pl-2 text-right">
                        <button
                          type="button"
                          disabled={isSpinning}
                          onClick={() => onDeleteParticipant(p.id)}
                          aria-label={`Xóa ${p.fullName}`}
                          className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer transition-colors"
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
      </div>
    </div>
  );
};
