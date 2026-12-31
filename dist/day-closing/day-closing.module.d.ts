import { Types } from 'mongoose';
declare class MethodTotal {
    method: string;
    kind: string;
    count: number;
    amount: number;
}
export declare class DayClosing {
    branch: Types.ObjectId;
    date: string;
    salesByMethod: MethodTotal[];
    receiptsByMethod: MethodTotal[];
    salesCount: number;
    salesTotal: number;
    creditSales: number;
    voidedCount: number;
    openingCash: number;
    cashSales: number;
    cashReceipts: number;
    cashExpenses: number;
    cashIncome: number;
    expectedCash: number;
    countedCash: number;
    difference: number;
    cashRemoved: number;
    closingFloat: number;
    note?: string;
    closedBy?: Types.ObjectId;
}
export declare class DayClosingModule {
}
export {};
