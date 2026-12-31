import { Model, Types } from 'mongoose';
import { Loan, LoanDocument } from './schemas/loan.schema';
import { CreateLoanDto, RepaymentDto } from './dto/loan.dto';
import { EmployeesService, Scope } from '../employees/employees.service';
import { CounterService } from '../common/counter.service';
export declare class LoansService {
    private readonly loanModel;
    private readonly employees;
    private readonly counter;
    constructor(loanModel: Model<Loan>, employees: EmployeesService, counter: CounterService);
    create(dto: CreateLoanDto, scope: Scope, userId: string): Promise<import("mongoose").Document<unknown, {}, Loan, {}, import("mongoose").DefaultSchemaOptions> & Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: Scope & {
        type?: string;
        status?: string;
        employee?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Loan, {}, import("mongoose").DefaultSchemaOptions> & Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<LoanDocument>;
    addManualRepayment(id: string, dto: RepaymentDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Loan, {}, import("mongoose").DefaultSchemaOptions> & Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, scope: Scope): Promise<void>;
    findActiveForEmployee(employee: Types.ObjectId): Promise<(import("mongoose").Document<unknown, {}, Loan, {}, import("mongoose").DefaultSchemaOptions> & Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    deductFromPayroll(loanId: Types.ObjectId, amount: number, payslip: Types.ObjectId): Promise<number>;
    reversePayrollDeduction(loanId: Types.ObjectId, payslip: Types.ObjectId): Promise<void>;
    private applyRepayment;
}
