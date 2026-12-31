import { Model, Types } from 'mongoose';
import { SerialUnit, SerialUnitDocument } from './schemas/serial.schema';
import { Product } from './schemas/product.schema';
import { BranchesService } from '../branches/branches.service';
type Id = string | Types.ObjectId;
export declare const normaliseSerial: (s: string) => string;
export interface SerialLine {
    product: Id;
    productName: string;
    quantity: number;
    serials?: string[];
}
export interface NewSerial {
    product: Id;
    serial: string;
    note?: string;
}
export declare class SerialsService {
    private readonly serialModel;
    private readonly productModel;
    private readonly branches;
    constructor(serialModel: Model<SerialUnit>, productModel: Model<Product>, branches: BranchesService);
    findExisting(serials: string[]): Promise<Set<string>>;
    register(rows: NewSerial[], branch: string, userId: string): Promise<{
        added: number;
        products: number;
    }>;
    list(query: {
        product?: string;
        branch?: string;
        status?: string;
        search?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, SerialUnit, {}, import("mongoose").DefaultSchemaOptions> & SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    lookup(serial: string): Promise<SerialUnitDocument>;
    findOne(serial: string): Promise<(import("mongoose").Document<unknown, {}, SerialUnit, {}, import("mongoose").DefaultSchemaOptions> & SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string): Promise<void>;
    validateForSale(lines: SerialLine[]): Promise<string[][]>;
    markSold(serials: string[], sale: {
        _id: Types.ObjectId;
        saleNo: string;
        branch: Id;
        date: Date;
        customerName?: string;
        customerPhone?: string;
    }): Promise<void>;
    releaseSale(saleId: Id): Promise<void>;
    private releaseSerials;
    private inStockFields;
}
export {};
