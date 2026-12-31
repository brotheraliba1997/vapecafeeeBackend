import { LoansService } from './loans.service';
import { CreateLoanDto, RepaymentDto } from './dto/loan.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class LoansController {
    private readonly loans;
    constructor(loans: LoansService);
    create(dto: CreateLoanDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/loan.schema").Loan, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/loan.schema").Loan & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, type?: string, status?: string, employee?: string, branch?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/loan.schema").Loan, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/loan.schema").Loan & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/loan.schema").Loan, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/loan.schema").Loan & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    repay(id: string, dto: RepaymentDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/loan.schema").Loan, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/loan.schema").Loan & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, user: AuthUser): Promise<void>;
}
