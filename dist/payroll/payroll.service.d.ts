import { Model } from 'mongoose';
import { Payslip, PayslipDocument } from './schemas/payslip.schema';
import { UpdatePayslipDto } from './dto/payroll.dto';
import { EmployeesService, Scope } from '../employees/employees.service';
import { LeavesService } from '../leaves/leaves.service';
import { LoansService } from '../loans/loans.service';
import { AttendanceService } from '../attendance/attendance.service';
export declare class PayrollService {
    private readonly payslipModel;
    private readonly employees;
    private readonly leaves;
    private readonly loans;
    private readonly attendance;
    constructor(payslipModel: Model<Payslip>, employees: EmployeesService, leaves: LeavesService, loans: LoansService, attendance: AttendanceService);
    generate(month: string, branch?: string): Promise<{
        month: string;
        created: number;
        skipped: number;
        payslips: (import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    findAll(query: Scope & {
        month?: string;
        status?: string;
        employee?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getOwned;
    findOne(id: string, scope: Scope): Promise<PayslipDocument>;
    update(id: string, dto: UpdatePayslipDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    refresh(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    pay(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    revert(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Payslip, {}, import("mongoose").DefaultSchemaOptions> & Payslip & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, scope: Scope): Promise<void>;
    private getDraft;
    private recalculate;
    private calculate;
}
