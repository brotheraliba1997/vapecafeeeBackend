import { BillType, Frequency, PaymentMethod, TxnType } from '../schemas/finance.schemas';
export declare class CreateFinanceCategoryDto {
    name: string;
    type: TxnType;
    isActive?: boolean;
}
declare const UpdateFinanceCategoryDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreateFinanceCategoryDto, "type">>>;
export declare class UpdateFinanceCategoryDto extends UpdateFinanceCategoryDto_base {
}
export declare class CreateTransactionDto {
    type: TxnType;
    category: string;
    branch?: string;
    amount: number;
    date?: string;
    paymentMethod?: PaymentMethod;
    description?: string;
    reference?: string;
}
declare const UpdateTransactionDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreateTransactionDto, "branch" | "type">>>;
export declare class UpdateTransactionDto extends UpdateTransactionDto_base {
}
export declare class CreateRecurringDto {
    name: string;
    category: string;
    branch?: string;
    amount: number;
    frequency: Frequency;
    startDate: string;
    endDate?: string;
    paymentMethod?: PaymentMethod;
    description?: string;
    isActive?: boolean;
}
declare const UpdateRecurringDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreateRecurringDto, "branch" | "frequency" | "startDate">>>;
export declare class UpdateRecurringDto extends UpdateRecurringDto_base {
}
export declare class CreateBillDto {
    branch?: string;
    billType: BillType;
    provider?: string;
    accountNumber?: string;
    billingMonth?: string;
    amount: number;
    dueDate?: string;
    isPrepaid?: boolean;
    units?: number;
    token?: string;
    paymentMethod?: PaymentMethod;
    paidDate?: string;
    note?: string;
}
declare const UpdateBillDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreateBillDto, "branch" | "paymentMethod" | "isPrepaid" | "paidDate">>>;
export declare class UpdateBillDto extends UpdateBillDto_base {
}
export declare class PayBillDto {
    paymentMethod?: PaymentMethod;
    paidDate?: string;
    token?: string;
}
export {};
