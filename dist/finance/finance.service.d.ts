import { OnModuleInit } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { FinanceCategory, FinanceCategoryDocument, PaymentMethod, Transaction, TransactionDocument, TxnSource, TxnType } from './schemas/finance.schemas';
import { CreateFinanceCategoryDto, CreateTransactionDto, UpdateFinanceCategoryDto, UpdateTransactionDto } from './dto/finance.dto';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { Sale } from '../sale/schemas/sale.schema';
import { Payslip } from '../payroll/schemas/payslip.schema';
export interface Scope {
    branch?: string;
}
export interface NewTransaction {
    type: TxnType;
    category: Types.ObjectId | string;
    branch: Types.ObjectId | string;
    amount: number;
    date: Date;
    paymentMethod?: PaymentMethod;
    description?: string;
    reference?: string;
    source: TxnSource;
    recurringExpense?: Types.ObjectId;
    periodDate?: Date;
    bill?: Types.ObjectId;
    createdBy?: Types.ObjectId | string;
}
export declare class FinanceService implements OnModuleInit {
    private readonly categoryModel;
    private readonly txnModel;
    private readonly saleModel;
    private readonly payslipModel;
    private readonly branches;
    private readonly counter;
    constructor(categoryModel: Model<FinanceCategory>, txnModel: Model<Transaction>, saleModel: Model<Sale>, payslipModel: Model<Payslip>, branches: BranchesService, counter: CounterService);
    onModuleInit(): Promise<void>;
    createCategory(dto: CreateFinanceCategoryDto): Promise<import("mongoose").Document<unknown, {}, FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findCategories(type?: string): Promise<(import("mongoose").Document<unknown, {}, FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateCategory(id: string, dto: UpdateFinanceCategoryDto): Promise<import("mongoose").Document<unknown, {}, FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    getCategory(id: string | Types.ObjectId, type: TxnType): Promise<FinanceCategoryDocument>;
    ensureExpenseCategory(name: string): Promise<FinanceCategoryDocument>;
    create(dto: CreateTransactionDto, branch: string, userId: string): Promise<import("mongoose").Document<unknown, {}, Transaction, {}, import("mongoose").DefaultSchemaOptions> & Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    record(data: NewTransaction): Promise<TransactionDocument>;
    findAll(query: Scope & {
        type?: string;
        category?: string;
        source?: string;
        from?: string;
        to?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Transaction, {}, import("mongoose").DefaultSchemaOptions> & Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<TransactionDocument>;
    update(id: string, dto: UpdateTransactionDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Transaction, {}, import("mongoose").DefaultSchemaOptions> & Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, scope: Scope): Promise<void>;
    deleteById(id: Types.ObjectId): Promise<void>;
    private assertNotFromBill;
    updateLinked(id: Types.ObjectId, changes: {
        amount?: number;
        date?: Date;
        description?: string;
    }): Promise<void>;
    profitAndLoss(query: Scope & {
        from?: string;
        to?: string;
    }): Promise<{
        from: string | null;
        to: string | null;
        sales: {
            count: number;
            billed: number;
            salesTax: number;
            fbrServiceFee: number;
            revenue: number;
            costOfGoodsSold: number;
        };
        grossProfit: number;
        otherIncome: {
            total: number;
            byCategory: {
                type: TxnType;
                category: string;
                total: number;
            }[];
        };
        expenses: {
            total: number;
            byCategory: {
                type: TxnType;
                category: string;
                total: number;
            }[];
        };
        salaries: number;
        netProfit: number;
    }>;
}
