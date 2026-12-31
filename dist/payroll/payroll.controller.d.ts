import { PayrollService } from './payroll.service';
import { GeneratePayrollDto, UpdatePayslipDto } from './dto/payroll.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class PayrollController {
    private readonly payroll;
    constructor(payroll: PayrollService);
    generate(dto: GeneratePayrollDto, user: AuthUser): Promise<{
        month: string;
        created: number;
        skipped: number;
        payslips: (import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    findAll(user: AuthUser, month?: string, status?: string, employee?: string, branch?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdatePayslipDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    refresh(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    pay(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    revert(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/payslip.schema").Payslip, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/payslip.schema").Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, user: AuthUser): Promise<void>;
}
