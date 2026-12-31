import { LeavesService } from './leaves.service';
import { ApplyLeaveDto, CreateLeaveTypeDto, ReviewLeaveDto, UpdateLeaveTypeDto } from './dto/leave.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class LeavesController {
    private readonly leaves;
    constructor(leaves: LeavesService);
    createType(dto: CreateLeaveTypeDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveType, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveType & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findTypes(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveType, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveType & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateType(id: string, dto: UpdateLeaveTypeDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveType, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveType & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    apply(dto: ApplyLeaveDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveRequest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, status?: string, employee?: string, branch?: string, year?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveRequest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    balance(user: AuthUser, employee?: string, year?: number): Promise<{
        employee: {
            _id: import("mongoose").Types.ObjectId;
            name: string;
        };
        year: number;
        balances: {
            leaveType: {
                _id: import("mongoose").Types.ObjectId;
                name: string;
                isPaid: boolean;
            };
            quota: number | null;
            used: number;
            pending: number;
            remaining: number | null;
        }[];
    }>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveRequest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    review(id: string, dto: ReviewLeaveDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveRequest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    cancel(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/leave.schema").LeaveRequest, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/leave.schema").LeaveRequest & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
