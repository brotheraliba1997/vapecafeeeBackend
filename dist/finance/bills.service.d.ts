import { Model, Types } from 'mongoose';
import { Bill, BillDocument } from './schemas/finance.schemas';
import { CreateBillDto, PayBillDto, UpdateBillDto } from './dto/finance.dto';
import { FinanceService, Scope } from './finance.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
export declare class BillsService {
    private readonly billModel;
    private readonly finance;
    private readonly branches;
    private readonly counter;
    constructor(billModel: Model<Bill>, finance: FinanceService, branches: BranchesService, counter: CounterService);
    create(dto: CreateBillDto, branch: string, userId: string): Promise<import("mongoose").Document<unknown, {}, Bill, {}, import("mongoose").DefaultSchemaOptions> & Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: Scope & {
        status?: string;
        type?: string;
        month?: string;
        overdue?: string;
        dueWithin?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Bill, {}, import("mongoose").DefaultSchemaOptions> & Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<BillDocument>;
    update(id: string, dto: UpdateBillDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Bill, {}, import("mongoose").DefaultSchemaOptions> & Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    pay(id: string, dto: PayBillDto, scope: Scope, userId: string): Promise<import("mongoose").Document<unknown, {}, Bill, {}, import("mongoose").DefaultSchemaOptions> & Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    unpay(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Bill, {}, import("mongoose").DefaultSchemaOptions> & Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, scope: Scope): Promise<void>;
    private markPaid;
}
