import { OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Attendance, AttendanceDocument, Punch, PunchSource, Shift } from './schemas/attendance.schemas';
import { ManualAttendanceDto, ManualPunchDto, UpdateAttendanceDto } from './dto/attendance.dto';
import { AttendanceSetupService } from './attendance-setup.service';
import { Employee } from '../employees/schemas/employee.schema';
import { LeaveRequest } from '../leaves/schemas/leave.schema';
interface Scope {
    branch?: string;
}
export interface IncomingPunch {
    deviceUserId: string;
    time: Date;
    state?: string;
    verifyMode?: string;
}
export declare class AttendanceService implements OnApplicationBootstrap, OnModuleDestroy {
    private readonly attendanceModel;
    private readonly punchModel;
    private readonly shiftModel;
    private readonly employeeModel;
    private readonly leaveModel;
    private readonly setup;
    private readonly logger;
    private timer?;
    constructor(attendanceModel: Model<Attendance>, punchModel: Model<Punch>, shiftModel: Model<Shift>, employeeModel: Model<Employee>, leaveModel: Model<LeaveRequest>, setup: AttendanceSetupService);
    onApplicationBootstrap(): void;
    onModuleDestroy(): void;
    private autoProcess;
    ingest(branch: string, punches: IncomingPunch[], source: PunchSource, extra?: {
        device?: Types.ObjectId;
        userId?: string;
    }): Promise<{
        received: number;
        saved: number;
        unknownIds: string[];
    }>;
    manualPunch(dto: ManualPunchDto, userId: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Punch, {}, import("mongoose").DefaultSchemaOptions> & Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findPunches(query: Scope & {
        employee?: string;
        from?: string;
        to?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Punch, {}, import("mongoose").DefaultSchemaOptions> & Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    removePunch(id: string, scope: Scope): Promise<void>;
    process(query: {
        from: string;
        to: string;
        branch?: string;
        employee?: string;
    }): Promise<{
        employees: number;
        days: number;
    }>;
    private processEmployee;
    private evaluate;
    private reprocessAround;
    private punchOwner;
    findAll(query: Scope & {
        from?: string;
        to?: string;
        employee?: string;
        status?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Attendance, {}, import("mongoose").DefaultSchemaOptions> & Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, scope: Scope): Promise<AttendanceDocument>;
    setManual(dto: ManualAttendanceDto, userId: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Attendance, {}, import("mongoose").DefaultSchemaOptions> & Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateAttendanceDto, userId: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Attendance, {}, import("mongoose").DefaultSchemaOptions> & Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    reset(id: string, scope: Scope): Promise<(import("mongoose").Document<unknown, {}, Attendance, {}, import("mongoose").DefaultSchemaOptions> & Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | {
        deleted: boolean;
    }>;
    private manualFields;
    summary(month: string, scope: Scope & {
        employee?: string;
    }): Promise<{
        month: string;
        from: string;
        to: string;
        employees: Record<string, unknown>[];
    }>;
    monthTotals(employeeId: Types.ObjectId, month: string): Promise<{
        absentDays: number;
        halfDays: number;
        lateCount: number;
        lateDeductionDays: number;
    } | null>;
    private getEmployee;
}
export {};
