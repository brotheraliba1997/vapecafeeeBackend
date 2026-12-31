import { Model, Types } from 'mongoose';
import { LeaveRequest, LeaveType, LeaveTypeDocument } from './schemas/leave.schema';
import { ApplyLeaveDto, CreateLeaveTypeDto, ReviewLeaveDto, UpdateLeaveTypeDto } from './dto/leave.dto';
import { EmployeesService } from '../employees/employees.service';
import type { AuthUser } from '../auth/auth.types';
export declare class LeavesService {
    private readonly typeModel;
    private readonly requestModel;
    private readonly employees;
    constructor(typeModel: Model<LeaveType>, requestModel: Model<LeaveRequest>, employees: EmployeesService);
    createType(dto: CreateLeaveTypeDto): Promise<LeaveTypeDocument>;
    findTypes(): Promise<(import("mongoose").Document<unknown, {}, LeaveType, {}, import("mongoose").DefaultSchemaOptions> & LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateType(id: string, dto: UpdateLeaveTypeDto): Promise<import("mongoose").Document<unknown, {}, LeaveType, {}, import("mongoose").DefaultSchemaOptions> & LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    apply(dto: ApplyLeaveDto, user: AuthUser, canManage: boolean): Promise<import("mongoose").Document<unknown, {}, LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: {
        status?: string;
        employee?: string;
        branch?: string;
        year?: string;
    }, user: AuthUser, canReadAll: boolean): Promise<(import("mongoose").Document<unknown, {}, LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser, canReadAll: boolean): Promise<import("mongoose").Document<unknown, {}, LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    review(id: string, dto: ReviewLeaveDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    cancel(id: string, user: AuthUser, canManage: boolean): Promise<import("mongoose").Document<unknown, {}, LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    balance(employeeId: string | undefined, year: number, user: AuthUser, canReadAll: boolean): Promise<{
        employee: {
            _id: Types.ObjectId;
            name: string;
        };
        year: number;
        balances: {
            leaveType: {
                _id: Types.ObjectId;
                name: string;
                isPaid: boolean;
            };
            quota: number | null;
            used: number;
            pending: number;
            remaining: number | null;
        }[];
    }>;
    unpaidDaysInMonth(employee: Types.ObjectId, month: string): Promise<number>;
    private usedDays;
    private getVisible;
    private resolveEmployee;
}
