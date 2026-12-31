import { Types } from 'mongoose';
import { InventoryService } from '../inventory/inventory.service';
import { CategoriesService } from '../categories/categories.service';
import { BranchesService } from '../branches/branches.service';
import { StockService } from '../stock/stock.service';
import { SaleService } from '../sale/sale.service';
import { PayrollService } from '../payroll/payroll.service';
import { FinanceService } from '../finance/finance.service';
import { SerialsService } from '../inventory/serials.service';
export declare class ExcelService {
    private readonly inventory;
    private readonly categories;
    private readonly branches;
    private readonly stock;
    private readonly sales;
    private readonly payroll;
    private readonly finance;
    private readonly serials;
    constructor(inventory: InventoryService, categories: CategoriesService, branches: BranchesService, stock: StockService, sales: SaleService, payroll: PayrollService, finance: FinanceService, serials: SerialsService);
    productTemplate(withProducts: boolean): Promise<import("@nestjs/common").StreamableFile>;
    importProducts(file: Express.Multer.File | undefined, branch: string | undefined, dryRun: boolean): Promise<{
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
    importSerials(file: Express.Multer.File | undefined, branch: string, userId: string, dryRun: boolean): Promise<{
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
    stockCountSheet(branch: string): Promise<import("@nestjs/common").StreamableFile>;
    importStockCount(file: Express.Multer.File | undefined, branch: string, userId: string, note?: string): Promise<import("mongoose").Document<unknown, {}, import("../stock/schemas/stock-count.schema").StockCount, {}, import("mongoose").DefaultSchemaOptions> & import("../stock/schemas/stock-count.schema").StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    exportStock(branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    exportSales(query: {
        branch?: string;
        from?: string;
        to?: string;
    }): Promise<import("@nestjs/common").StreamableFile>;
    exportPayroll(month: string, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    exportProfitLoss(query: {
        branch?: string;
        from?: string;
        to?: string;
    }): Promise<import("@nestjs/common").StreamableFile>;
}
