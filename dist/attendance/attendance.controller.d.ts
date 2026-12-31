import { AttendanceService } from './attendance.service';
import { AttendanceSetupService } from './attendance-setup.service';
import { AttendanceExcelService } from './attendance-excel.service';
import { CreateDeviceDto, CreateHolidayDto, CreateShiftDto, ManualAttendanceDto, ManualPunchDto, ProcessDto, UpdateAttendanceDto, UpdateDeviceDto, UpdateHolidayDto, UpdateShiftDto } from './dto/attendance.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class AttendanceController {
    private readonly attendance;
    private readonly setup;
    private readonly excel;
    constructor(attendance: AttendanceService, setup: AttendanceSetupService, excel: AttendanceExcelService);
    createShift(dto: CreateShiftDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Shift, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findShifts(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Shift, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findShift(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Shift, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateShift(id: string, dto: UpdateShiftDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Shift, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeShift(id: string): Promise<void>;
    createHoliday(dto: CreateHolidayDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Holiday, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findHolidays(user: AuthUser, year?: string, branch?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Holiday, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateHoliday(id: string, dto: UpdateHolidayDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Holiday, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeHoliday(id: string): Promise<void>;
    createDevice(dto: CreateDeviceDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findDevices(user: AuthUser, branch?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findDevice(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateDevice(id: string, dto: UpdateDeviceDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeDevice(id: string, user: AuthUser): Promise<void>;
    manualPunch(dto: ManualPunchDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Punch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Punch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findPunches(user: AuthUser, branch?: string, employee?: string, from?: string, to?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Punch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Punch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    removePunch(id: string, user: AuthUser): Promise<void>;
    template(): Promise<import("@nestjs/common").StreamableFile>;
    importPunches(file: Express.Multer.File, user: AuthUser, branch?: string, dryRun?: string): Promise<{
        dryRun: boolean;
        punches: number;
        employeeIds: number;
    } | {
        received: number;
        saved: number;
        unknownIds: string[];
        dryRun: boolean;
        punches?: undefined;
        employeeIds?: undefined;
    }>;
    report(user: AuthUser, month: string, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
    process(dto: ProcessDto, user: AuthUser): Promise<{
        employees: number;
        days: number;
    }>;
    summary(user: AuthUser, month: string, branch?: string, employee?: string): Promise<{
        month: string;
        from: string;
        to: string;
        employees: Record<string, unknown>[];
    }>;
    findAll(user: AuthUser, branch?: string, employee?: string, from?: string, to?: string, date?: string, status?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Attendance, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Attendance & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    setManual(dto: ManualAttendanceDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Attendance, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Attendance & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Attendance, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Attendance & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateAttendanceDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Attendance, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Attendance & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    reset(id: string, user: AuthUser): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/attendance.schemas").Attendance, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/attendance.schemas").Attendance & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | {
        deleted: boolean;
    }>;
}
