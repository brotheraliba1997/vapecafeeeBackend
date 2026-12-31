import { StreamableFile } from '@nestjs/common';
import ExcelJS from 'exceljs';
export declare const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export declare const MONEY = "#,##0.00";
export declare const DATE = "dd-mmm-yyyy";
export declare const TEXT = "@";
export interface Column {
    header: string;
    key: string;
    width?: number;
    format?: string;
}
export declare function addSheet(wb: ExcelJS.Workbook, name: string, columns: Column[], rows: Record<string, unknown>[]): ExcelJS.Worksheet;
export declare function addTotals(ws: ExcelJS.Worksheet, labelKey: string, sumKeys: string[], rows: Record<string, unknown>[]): void;
export declare function toFile(wb: ExcelJS.Workbook, filename: string): Promise<StreamableFile>;
export declare function newWorkbook(): ExcelJS.Workbook;
export declare function readSheet(file: Express.Multer.File | undefined): Promise<{
    rowNumber: number;
    data: Record<string, unknown>;
}[]>;
export declare function normaliseHeader(h: string): string;
export declare class RowErrors {
    readonly list: {
        row: number;
        message: string;
    }[];
    add(row: number, message: string): void;
    text(row: number, data: Record<string, unknown>, key: string, label: string, required?: boolean): string | undefined;
    number(row: number, data: Record<string, unknown>, key: string, label: string, opts?: {
        required?: boolean;
        integer?: boolean;
        min?: number;
    }): number | undefined;
    throwIfAny(): void;
}
export declare function round2(n: number): number;
