import { Model, Types } from 'mongoose';
import { StockTransfer, StockTransferDocument } from './schemas/stock-transfer.schema';
import { StockCount, StockCountDocument } from './schemas/stock-count.schema';
import { CreateStockCountDto, CreateTransferDto } from './dto/stock.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
interface Scope {
    branch?: string;
}
export declare class StockService {
    private readonly transferModel;
    private readonly countModel;
    private readonly inventory;
    private readonly branches;
    private readonly counter;
    constructor(transferModel: Model<StockTransfer>, countModel: Model<StockCount>, inventory: InventoryService, branches: BranchesService, counter: CounterService);
    createTransfer(dto: CreateTransferDto, fromBranch: string, userId: string): Promise<StockTransferDocument>;
    findTransfers(query: Scope & {
        from?: string;
        to?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, StockTransfer, {}, import("mongoose").DefaultSchemaOptions> & StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findTransfer(id: string, scope: Scope): Promise<StockTransferDocument>;
    cancelTransfer(id: string, scope: Scope): Promise<void>;
    createCount(dto: CreateStockCountDto, branch: string, userId: string): Promise<StockCountDocument>;
    findCounts(query: Scope & {
        from?: string;
        to?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, StockCount, {}, import("mongoose").DefaultSchemaOptions> & StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findCount(id: string, scope: Scope): Promise<StockCountDocument>;
    shortageSummary(query: Scope & {
        from?: string;
        to?: string;
    }): Promise<any[]>;
}
export {};
