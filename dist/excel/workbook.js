"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RowErrors = exports.TEXT = exports.DATE = exports.MONEY = exports.XLSX_MIME = void 0;
exports.addSheet = addSheet;
exports.addTotals = addTotals;
exports.toFile = toFile;
exports.newWorkbook = newWorkbook;
exports.readSheet = readSheet;
exports.normaliseHeader = normaliseHeader;
exports.round2 = round2;
const common_1 = require("@nestjs/common");
const exceljs_1 = __importDefault(require("exceljs"));
exports.XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
exports.MONEY = '#,##0.00';
exports.DATE = 'dd-mmm-yyyy';
exports.TEXT = '@';
function addSheet(wb, name, columns, rows) {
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
function addTotals(ws, labelKey, sumKeys, rows) {
    const totals = { [labelKey]: 'TOTAL' };
    for (const k of sumKeys) {
        totals[k] = round2(rows.reduce((s, r) => s + (Number(r[k]) || 0), 0));
    }
    const row = ws.addRow(totals);
    row.font = { bold: true };
    row.border = { top: { style: 'thin' } };
}
async function toFile(wb, filename) {
    const buffer = Buffer.from(await wb.xlsx.writeBuffer());
    return new common_1.StreamableFile(buffer, {
        type: exports.XLSX_MIME,
        disposition: `attachment; filename="${filename}"`,
    });
}
function newWorkbook() {
    const wb = new exceljs_1.default.Workbook();
    wb.creator = 'Vafe Cafe ERP';
    wb.created = new Date();
    return wb;
}
async function readSheet(file) {
    if (!file)
        throw new common_1.BadRequestException('Attach the Excel file as "file"');
    if (!/\.xlsx$/i.test(file.originalname)) {
        throw new common_1.BadRequestException('Only .xlsx files are supported (in Excel: Save As > Excel Workbook)');
    }
    const wb = new exceljs_1.default.Workbook();
    try {
        await wb.xlsx.load(file.buffer);
    }
    catch {
        throw new common_1.BadRequestException('Could not read the file; is it a valid .xlsx?');
    }
    const ws = wb.worksheets[0];
    if (!ws)
        throw new common_1.BadRequestException('The file has no sheets');
    const headers = [];
    ws.getRow(1).eachCell((cell, col) => {
        headers[col] = normaliseHeader(cellText(cell.value));
    });
    const rows = [];
    ws.eachRow((row, rowNumber) => {
        if (rowNumber === 1)
            return;
        const data = {};
        let hasValue = false;
        row.eachCell((cell, col) => {
            const key = headers[col];
            if (!key)
                return;
            const value = cellValue(cell.value);
            if (value !== '' && value != null)
                hasValue = true;
            data[key] = value;
        });
        if (hasValue)
            rows.push({ rowNumber, data });
    });
    return rows;
}
function normaliseHeader(h) {
    return h.toLowerCase().replace(/[^a-z0-9]/g, '');
}
function cellValue(v) {
    if (v == null)
        return '';
    if (typeof v === 'object' && !(v instanceof Date)) {
        if ('result' in v)
            return cellValue(v.result);
        if ('richText' in v)
            return v.richText.map((t) => t.text).join('');
        if ('text' in v)
            return v.text;
        return '';
    }
    return typeof v === 'string' ? v.trim() : v;
}
function cellText(v) {
    return asString(cellValue(v));
}
function asString(v) {
    if (v instanceof Date)
        return v.toISOString().slice(0, 10);
    if (typeof v === 'string')
        return v;
    if (typeof v === 'number' || typeof v === 'boolean')
        return String(v);
    return '';
}
class RowErrors {
    list = [];
    add(row, message) {
        this.list.push({ row, message });
    }
    text(row, data, key, label, required = false) {
        const v = data[key];
        const s = asString(v).trim();
        if (!s) {
            if (required)
                this.add(row, `${label} is required`);
            return undefined;
        }
        return s;
    }
    number(row, data, key, label, opts = {}) {
        const v = data[key];
        if (v === '' || v == null) {
            if (opts.required)
                this.add(row, `${label} is required`);
            return undefined;
        }
        const n = typeof v === 'number' ? v : Number(asString(v).replace(/,/g, '') || NaN);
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
    throwIfAny() {
        if (this.list.length) {
            throw new common_1.BadRequestException({
                message: `The file has ${this.list.length} problem(s); nothing was imported`,
                errors: this.list.slice(0, 200),
            });
        }
    }
}
exports.RowErrors = RowErrors;
function round2(n) {
    return Math.round(n * 100) / 100;
}
//# sourceMappingURL=workbook.js.map