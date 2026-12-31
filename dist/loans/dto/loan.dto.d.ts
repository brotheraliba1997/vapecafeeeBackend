import { LoanType } from '../schemas/loan.schema';
export declare class CreateLoanDto {
    type: LoanType;
    employee: string;
    amount: number;
    installmentAmount?: number;
    date?: string;
    reason?: string;
}
export declare class RepaymentDto {
    amount: number;
    date?: string;
    note?: string;
}
