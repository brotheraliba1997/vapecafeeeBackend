import { OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { Model } from 'mongoose';
import { Frequency, RecurringExpense, RecurringExpenseDocument } from './schemas/finance.schemas';
import { CreateRecurringDto, UpdateRecurringDto } from './dto/finance.dto';
import { FinanceService, Scope } from './finance.service';
import { BranchesService } from '../branches/branches.service';
export declare class RecurringService implements OnApplicationBootstrap, OnModuleDestroy {
    private readonly recurringModel;
    private readonly finance;
    private readonly branches;
    private readonly logger;
    private timer?;
    private running;
    constructor(recurringModel: Model<RecurringExpense>, finance: FinanceService, branches: BranchesService);
    onApplicationBootstrap(): void;
    onModuleDestroy(): void;
    create(dto: CreateRecurringDto, branch: string, userId: string): Promise<import("mongoose").Document<unknown, {}, RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: Scope & {
        active?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<RecurringExpenseDocument>;
    update(id: string, dto: UpdateRecurringDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    stop(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    runDue(now?: Date): Promise<number>;
    private runDueSafely;
}
export declare function nextDate(from: Date, freq: Frequency, anchor: Date): Date;
