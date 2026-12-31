import { PurchaseService } from './purchase.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UpdatePurchaseDto } from './dto/update-purchase.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class PurchaseController {
    private readonly purchaseService;
    constructor(purchaseService: PurchaseService);
    create(dto: CreatePurchaseDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/purchase.schema").Purchase, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/purchase.schema").Purchase & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, branch?: string, from?: string, to?: string, supplier?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/purchase.schema").Purchase, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/purchase.schema").Purchase & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/purchase.schema").Purchase, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/purchase.schema").Purchase & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdatePurchaseDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/purchase.schema").Purchase, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/purchase.schema").Purchase & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, user: AuthUser): Promise<void>;
}
