import { BadRequestException, StreamableFile } from '@nestjs/common';
import ExcelJS from 'exceljs';

export const XLSX_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const MONEY = '#,##0.00';
export const DATE = 'dd-mmm-yyyy';
/** Excel "Text" cell format (keeps long scanned numbers intact). */
export const TEXT = '@';

export interface Column {
  header: string;
  key: string;
  width?: number;
  /** Excel number format, e.g. MONEY or DATE. */
  format?: string;
}

/** Adds a sheet with a bold, frozen, filterable header row. */
export function addSheet(
  wb: ExcelJS.Workbook,
  name: string,
  columns: Column[],
  rows: Record<string, unknown>[],
): ExcelJS.Worksheet {
  const ws = wb.addWorksheet(name, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });
  ws.columns = columns.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width ?? Math.max(12, c.header.length + 2),
    style: c.format ? { numFmt: c.format } : undefined,
  }));
  const header = ws.getRow(1);
  header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  header.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F4E79' },
  };
  header.alignment = { vertical: 'middle' };
  header.height = 20;
  ws.addRows(rows);
  if (rows.length) {
    ws.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: 1, column: columns.length },
    };
  }
  return ws;
}

/** Appends a bold totals row summing the given column keys. */
export function addTotals(
  ws: ExcelJS.Worksheet,
  labelKey: string,
  sumKeys: string[],
  rows: Record<string, unknown>[],
) {
  const totals: Record<string, unknown> = { [labelKey]: 'TOTAL' };
  for (const k of sumKeys) {
    totals[k] = round2(rows.reduce((s, r) => s + (Number(r[k]) || 0), 0));
  }
  const row = ws.addRow(totals);
  row.font = { bold: true };
  row.border = { top: { style: 'thin' } };
}

export async function toFile(
  wb: ExcelJS.Workbook,
  filename: string,
): Promise<StreamableFile> {
  const buffer = Buffer.from(await wb.xlsx.writeBuffer());
  return new StreamableFile(buffer, {
    type: XLSX_MIME,
    disposition: `attachment; filename="${filename}"`,
  });
}

export function newWorkbook(): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Vafe Cafe ERP';
  wb.created = new Date();
  return wb;
}

/**
 * Reads the first sheet of an uploaded .xlsx into objects keyed by
 * normalised header ("Cost Price*" -> "costprice"). Blank rows are skipped.
 * `rowNumber` is the Excel row number, for error messages.
 */
export async function readSheet(
  file: Express.Multer.File | undefined,
): Promise<{ rowNumber: number; data: Record<string, unknown> }[]> {
  if (!file) throw new BadRequestException('Attach the Excel file as "file"');
  if (!/\.xlsx$/i.test(file.originalname)) {
    throw new BadRequestException(
      'Only .xlsx files are supported (in Excel: Save As > Excel Workbook)',
    );
  }
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(file.buffer as unknown as ArrayBuffer);
  } catch {
    throw new BadRequestException(
      'Could not read the file; is it a valid .xlsx?',
    );
  }
  const ws = wb.worksheets[0];
  if (!ws) throw new BadRequestException('The file has no sheets');

  const headers: string[] = [];
  ws.getRow(1).eachCell((cell, col) => {
    headers[col] = normaliseHeader(cellText(cell.value));
  });

  const rows: { rowNumber: number; data: Record<string, unknown> }[] = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const data: Record<string, unknown> = {};
    let hasValue = false;
    row.eachCell((cell, col) => {
      const key = headers[col];
      if (!key) return;
      const value = cellValue(cell.value);
      if (value !== '' && value != null) hasValue = true;
      data[key] = value;
    });
    if (hasValue) rows.push({ rowNumber, data });
  });
  return rows;
}

export function normaliseHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** Unwraps formulas, rich text and hyperlinks to a plain value. */
function cellValue(v: ExcelJS.CellValue): unknown {
  if (v == null) return '';
  if (typeof v === 'object' && !(v instanceof Date)) {
    if ('result' in v) return cellValue(v.result);
    if ('richText' in v) return v.richText.map((t) => t.text).join('');
    if ('text' in v) return v.text;
    return '';
  }
  return typeof v === 'string' ? v.trim() : v;
}

function cellText(v: ExcelJS.CellValue): string {
  return asString(cellValue(v));
}

/** Plain cell values (string/number/boolean/Date) as text; anything else is "". */
function asString(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return '';
}

/** Validation helpers that collect messages instead of throwing. */
export class RowErrors {
  readonly list: { row: number; message: string }[] = [];

  add(row: number, message: string) {
    this.list.push({ row, message });
  }

  text(
    row: number,
    data: Record<string, unknown>,
    key: string,
    label: string,
    required = false,
  ): string | undefined {
    const v = data[key];
    const s = asString(v).trim();
    if (!s) {
      if (required) this.add(row, `${label} is required`);
      return undefined;
    }
    return s;
  }

  number(
    row: number,
    data: Record<string, unknown>,
    key: string,
    label: string,
    opts: { required?: boolean; integer?: boolean; min?: number } = {},
  ): number | undefined {
    const v = data[key];
    if (v === '' || v == null) {
      if (opts.required) this.add(row, `${label} is required`);
      return undefined;
    }
    const n =
      typeof v === 'number' ? v : Number(asString(v).replace(/,/g, '') || NaN);
    if (!Number.isFinite(n)) {
      this.add(row, `${label} must be a number (got "${asString(v)}")`);
      return undefined;
    }
    if (opts.integer && !Number.isInteger(n)) {
      this.add(row, `${label} must be a whole number`);
      return undefined;
    }
    if (opts.min != null && n < opts.min) {
      this.add(row, `${label} cannot be less than ${opts.min}`);
      return undefined;
    }
    return n;
  }

  /** Throws a 400 listing every problem, if there were any. */
  throwIfAny() {
    if (this.list.length) {
      throw new BadRequestException({
        message: `The file has ${this.list.length} problem(s); nothing was imported`,
        errors: this.list.slice(0, 200),
      });
    }
  }
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
