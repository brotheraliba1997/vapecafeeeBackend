import { Model } from 'mongoose';
import { Purchase, PurchaseDocument } from './schemas/purchase.schema';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UpdatePurchaseDto } from './dto/update-purchase.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
interface Scope {
    branch?: string;
}
export declare class PurchaseService {
    private readonly purchaseModel;
    private readonly inventory;
    private readonly branches;
    private readonly counter;
    constructor(purchaseModel: Model<Purchase>, inventory: InventoryService, branches: BranchesService, counter: CounterService);
    create(dto: CreatePurchaseDto, branch: string, userId: string): Promise<PurchaseDocument>;
    findAll(query: Scope & {
        from?: string;
        to?: string;
        supplier?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Purchase, {}, import("mongoose").DefaultSchemaOptions> & Purchase & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<PurchaseDocument>;
    update(id: string, dto: UpdatePurchaseDto, scope: Scope): Promise<PurchaseDocument>;
    remove(id: string, scope: Scope): Promise<void>;
}
export {};
