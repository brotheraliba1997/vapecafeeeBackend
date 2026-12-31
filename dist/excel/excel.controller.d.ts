import { ExcelService } from './excel.service';
import type { AuthUser } from '../auth/auth.types';
export declare class ExcelController {
    private readonly excel;
    constructor(excel: ExcelService);
    productTemplate(withProducts?: string): Promise<import("@nestjs/common").StreamableFile>;
    importProducts(file: Express.Multer.File, user: AuthUser, branch?: string, dryRun?: string): Promise<{
        rows: number;
        toCreate: number;
        toUpdate: number;
        dryRun: boolean;
    } | {
        created: number;
        updated: number;
        stockAdded: number;
        rows: number;
        toCreate: number;
        toUpdate: number;
        dryRun: boolean;
    }>;
    serialTemplate(): Promise<import("@nestjs/common").StreamableFile>;
    importSerials(file: Express.Multer.File, user: AuthUser, branch?: string, dryRun?: string): Promise<{
        serials: number;
        newProducts: {
            sku: string;
            name: string;
            openingStock: number;
        }[];
        existingProducts: {
            sku: string;
            serials: number;
        }[];
        dryRun: boolean;
    }>;
    stockCountSheet(user: AuthUser, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    importStockCount(file: Express.Multer.File, user: AuthUser, branch?: string, note?: string): Promise<import("mongoose").Document<unknown, {}, import("../stock/schemas/stock-count.schema").StockCount, {}, import("mongoose").DefaultSchemaOptions> & import("../stock/schemas/stock-count.schema").StockCount & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    exportStock(user: AuthUser, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    exportSales(user: AuthUser, branch?: string, from?: string, to?: string): Promise<import("@nestjs/common").StreamableFile>;
    exportPayroll(user: AuthUser, month?: string, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    exportProfitLoss(user: AuthUser, branch?: string, from?: string, to?: string): Promise<import("@nestjs/common").StreamableFile>;
}
