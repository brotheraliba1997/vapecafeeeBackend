import { Model, Types } from 'mongoose';
import { Sale, SaleDocument } from './schemas/sale.schema';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { OffersService } from '../offers/offers.service';
import { PaymentMethodsService } from '../payment-methods/payment-methods.service';
import { CustomersService } from '../customers/customers.service';
import { FbrService } from '../fbr/fbr.service';
import { SerialsService } from '../inventory/serials.service';
interface Scope {
    branch?: string;
}
export declare const NOT_VOID: {
    isVoid: {
        $ne: boolean;
    };
};
export declare class SaleService {
    private readonly saleModel;
    private readonly inventory;
    private readonly branches;
    private readonly counter;
    private readonly offers;
    private readonly paymentMethods;
    private readonly customers;
    private readonly fbr;
    private readonly serials;
    constructor(saleModel: Model<Sale>, inventory: InventoryService, branches: BranchesService, counter: CounterService, offers: OffersService, paymentMethods: PaymentMethodsService, customers: CustomersService, fbr: FbrService, serials: SerialsService);
    create(dto: CreateSaleDto, branch: string, userId: string): Promise<SaleDocument>;
    findAll(query: Scope & {
        from?: string;
        to?: string;
        customer?: string;
        includeVoid?: string;
        fbrStatus?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Sale, {}, import("mongoose").DefaultSchemaOptions> & Sale & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    summary(query: Scope & {
        from?: string;
        to?: string;
    }): Promise<{
        byBranch: {
            [x: string]: unknown;
        }[];
        byPayment: object[];
    }>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<SaleDocument>;
    update(id: string, dto: UpdateSaleDto, scope: Scope): Promise<SaleDocument>;
    void(id: string, scope: Scope, userId: string, reason?: string): Promise<SaleDocument>;
}
export {};
