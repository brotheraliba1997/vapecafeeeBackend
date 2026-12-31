import { StockService } from './stock.service';
import { CreateStockCountDto, CreateTransferDto } from './dto/stock.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class StockController {
    private readonly stock;
    constructor(stock: StockService);
    createTransfer(dto: CreateTransferDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/stock-transfer.schema").StockTransfer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-transfer.schema").StockTransfer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findTransfers(user: AuthUser, branch?: string, from?: string, to?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/stock-transfer.schema").StockTransfer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-transfer.schema").StockTransfer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findTransfer(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/stock-transfer.schema").StockTransfer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-transfer.schema").StockTransfer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    cancelTransfer(id: string, user: AuthUser): Promise<void>;
    createCount(dto: CreateStockCountDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/stock-count.schema").StockCount, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-count.schema").StockCount & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findCounts(user: AuthUser, branch?: string, from?: string, to?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/stock-count.schema").StockCount, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-count.schema").StockCount & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    shortage(user: AuthUser, branch?: string, from?: string, to?: string): Promise<any[]>;
    findCount(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/stock-count.schema").StockCount, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/stock-count.schema").StockCount & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
