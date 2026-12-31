import { FinanceService } from './finance.service';
import { RecurringService } from './recurring.service';
import { BillsService } from './bills.service';
import { CreateBillDto, CreateFinanceCategoryDto, CreateRecurringDto, CreateTransactionDto, PayBillDto, UpdateBillDto, UpdateFinanceCategoryDto, UpdateRecurringDto, UpdateTransactionDto } from './dto/finance.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class FinanceController {
    private readonly finance;
    private readonly recurring;
    private readonly bills;
    constructor(finance: FinanceService, recurring: RecurringService, bills: BillsService);
    createCategory(dto: CreateFinanceCategoryDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").FinanceCategory & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findCategories(type?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").FinanceCategory & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateCategory(id: string, dto: UpdateFinanceCategoryDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").FinanceCategory, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").FinanceCategory & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    create(dto: CreateTransactionDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Transaction, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Transaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, type?: string, category?: string, source?: string, branch?: string, from?: string, to?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Transaction, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Transaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Transaction, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Transaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateTransactionDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Transaction, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Transaction & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, user: AuthUser): Promise<void>;
    profitAndLoss(user: AuthUser, branch?: string, from?: string, to?: string): Promise<{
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
                type: import("./schemas/finance.schemas").TxnType;
                category: string;
                total: number;
            }[];
        };
        expenses: {
            total: number;
            byCategory: {
                type: import("./schemas/finance.schemas").TxnType;
                category: string;
                total: number;
            }[];
        };
        salaries: number;
        netProfit: number;
    }>;
    createRecurring(dto: CreateRecurringDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findRecurring(user: AuthUser, branch?: string, active?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    runRecurring(): Promise<{
        booked: number;
    }>;
    findRecurringOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateRecurring(id: string, dto: UpdateRecurringDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    stopRecurring(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").RecurringExpense, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").RecurringExpense & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    createBill(dto: CreateBillDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findBills(user: AuthUser, branch?: string, status?: string, type?: string, month?: string, overdue?: string, dueWithin?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findBill(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateBill(id: string, dto: UpdateBillDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    payBill(id: string, dto: PayBillDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    unpayBill(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/finance.schemas").Bill, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/finance.schemas").Bill & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeBill(id: string, user: AuthUser): Promise<void>;
}
