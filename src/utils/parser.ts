import * as XLSX from 'xlsx';
import { Participant } from '../types/luckyDraw';

/**
 * Parses lines containing participant names (one per line).
 * Also gracefully extracts the name if pasted from pipe/CSV/tab columns.
 */
export function parseBulkParticipants(rawText: string): {
  participants: Participant[];
  error?: string;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) {
    return {
      participants: [],
      error: 'Danh sách trống. Vui lòng nhập ít nhất 1 tên người tham gia.',
    };
  }

  const parsed: Participant[] = [];

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    let fullName = line;

    // Gracefully support pasted tabular data if present
    if (line.includes('|') || line.includes('\t') || line.includes(';') || line.includes(',')) {
      const separator = line.includes('|')
        ? '|'
        : line.includes('\t')
          ? '\t'
          : line.includes(';')
            ? ';'
            : ',';
      const parts = line
        .split(separator)
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        // If col 0 looks like STT/code, pick col 1; otherwise pick col 0
        const col0 = parts[0];
        if (/^\d+$/.test(col0) || /^[A-Z]{2,}-\d+/i.test(col0)) {
          fullName = parts[1];
        } else {
          fullName = col0;
        }
      } else if (parts.length === 1) {
        fullName = parts[0];
      }
    }

    // Skip possible header row
    if (idx === 0 && /^(stt|họ và tên|họ tên|tên|name|full name)$/i.test(fullName)) {
      continue;
    }

    if (!fullName) {
      continue;
    }

    parsed.push({
      id: `p-custom-${idx + 1}-${Date.now()}`,
      fullName,
    });
  }

  if (parsed.length === 0) {
    return {
      participants: [],
      error: 'Không tìm thấy tên hợp lệ nào trong dữ liệu vừa nhập.',
    };
  }

  return { participants: parsed };
}

/**
 * Parses an Excel (.xlsx, .xls) or CSV/TXT file into participants.
 */
export async function parseExcelOrTextFile(file: File): Promise<{
  participants: Participant[];
  error?: string;
}> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.txt') || lowerName.endsWith('.csv')) {
    try {
      const text = await file.text();
      return parseBulkParticipants(text);
    } catch {
      return {
        participants: [],
        error: 'Không thể đọc tệp văn bản/CSV. Vui lòng kiểm tra lại định dạng tệp.',
      };
    }
  }

  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];

    if (!firstSheetName) {
      return {
        participants: [],
        error: 'File Excel không có trang tính (sheet) nào.',
      };
    }

    const sheet = workbook.Sheets[firstSheetName];
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
    });

    if (!rows || rows.length === 0) {
      return {
        participants: [],
        error: 'File Excel đang trống.',
      };
    }

    let nameColIndex = -1;
    let startRowIndex = 0;

    // Inspect the first row to detect a header like "Họ và tên", "Họ tên", "Tên", "Name"
    const firstRow = rows[0].map((cell) => String(cell ?? '').trim());
    const detectedHeaderCol = firstRow.findIndex((cell) =>
      /^(họ và tên|họ tên|tên|họ & tên|full\s*name|name|nhân viên|người tham gia)$/i.test(cell)
    );

    if (detectedHeaderCol !== -1) {
      nameColIndex = detectedHeaderCol;
      startRowIndex = 1;
    } else {
      // Check if first row looks like a generic header row containing "STT" or "Mã"
      const hasSttOrCodeHeader = firstRow.some((cell) =>
        /^(stt|no\.?|mã|mã nv|id|bộ phận|phòng ban)$/i.test(cell)
      );
      if (hasSttOrCodeHeader) {
        startRowIndex = 1;
      }
    }

    const parsed: Participant[] = [];

    for (let r = startRowIndex; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0) continue;

      let candidateName = '';

      if (nameColIndex !== -1) {
        candidateName = String(row[nameColIndex] ?? '').trim();
      } else {
        const nonEmptyCells = row
          .map((c) => String(c ?? '').trim())
          .filter((c) => c.length > 0);

        if (nonEmptyCells.length === 0) continue;

        if (nonEmptyCells.length >= 2) {
          const firstCell = nonEmptyCells[0];
          // If first column is purely numeric (STT) or employee code like USB-001, pick column 2
          if (/^\d+$/.test(firstCell) || /^[A-Z]{1,5}[-_]?\d+$/i.test(firstCell)) {
            candidateName = nonEmptyCells[1];
          } else {
            candidateName = firstCell;
          }
        } else {
          candidateName = nonEmptyCells[0];
        }
      }

      if (!candidateName) continue;

      parsed.push({
        id: `p-xlsx-${r + 1}-${Date.now()}`,
        fullName: candidateName,
      });
    }

    if (parsed.length === 0) {
      return {
        participants: [],
        error: 'Không tìm thấy họ tên hợp lệ trong file Excel. Hãy đảm bảo file có cột tên người tham gia.',
      };
    }

    return { participants: parsed };
  } catch {
    return {
      participants: [],
      error: 'Không thể đọc file Excel. Vui lòng dùng định dạng .xlsx, .xls hoặc .csv hợp lệ.',
    };
  }
}

export function formatParticipantsToLines(participants: Participant[]): string {
  return participants.map((p) => p.fullName).join('\n');
}
