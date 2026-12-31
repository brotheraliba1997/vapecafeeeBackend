import { Model } from 'mongoose';
import { AttendanceDevice, Holiday, Shift } from './schemas/attendance.schemas';
import { CreateDeviceDto, CreateHolidayDto, CreateShiftDto, UpdateDeviceDto, UpdateHolidayDto, UpdateShiftDto } from './dto/attendance.dto';
import { Employee } from '../employees/schemas/employee.schema';
import { BranchesService } from '../branches/branches.service';
export declare class AttendanceSetupService {
    private readonly shiftModel;
    private readonly holidayModel;
    private readonly deviceModel;
    private readonly employeeModel;
    private readonly branches;
    constructor(shiftModel: Model<Shift>, holidayModel: Model<Holiday>, deviceModel: Model<AttendanceDevice>, employeeModel: Model<Employee>, branches: BranchesService);
    createShift(dto: CreateShiftDto): Promise<import("mongoose").Document<unknown, {}, Shift, {}, import("mongoose").DefaultSchemaOptions> & Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findShifts(): Promise<(import("mongoose").Document<unknown, {}, Shift, {}, import("mongoose").DefaultSchemaOptions> & Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findShift(id: string): Promise<import("mongoose").Document<unknown, {}, Shift, {}, import("mongoose").DefaultSchemaOptions> & Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateShift(id: string, dto: UpdateShiftDto): Promise<import("mongoose").Document<unknown, {}, Shift, {}, import("mongoose").DefaultSchemaOptions> & Shift & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeShift(id: string): Promise<void>;
    createHoliday(dto: CreateHolidayDto): Promise<import("mongoose").Document<unknown, {}, Holiday, {}, import("mongoose").DefaultSchemaOptions> & Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findHolidays(query: {
        year?: string;
        branch?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Holiday, {}, import("mongoose").DefaultSchemaOptions> & Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateHoliday(id: string, dto: UpdateHolidayDto): Promise<import("mongoose").Document<unknown, {}, Holiday, {}, import("mongoose").DefaultSchemaOptions> & Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeHoliday(id: string): Promise<import("mongoose").Document<unknown, {}, Holiday, {}, import("mongoose").DefaultSchemaOptions> & Holiday & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    holidayMap(from: string, to: string, branch: string): Promise<Map<string, string>>;
    createDevice(dto: CreateDeviceDto, branch: string): Promise<import("mongoose").Document<unknown, {}, AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findDevices(branch?: string): Promise<(import("mongoose").Document<unknown, {}, AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findDevice(id: string, branch?: string): Promise<import("mongoose").Document<unknown, {}, AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    updateDevice(id: string, dto: UpdateDeviceDto, branch?: string): Promise<import("mongoose").Document<unknown, {}, AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    removeDevice(id: string, branch?: string): Promise<void>;
    findActiveDeviceBySerial(serialNumber: string): Promise<(import("mongoose").Document<unknown, {}, AttendanceDevice, {}, import("mongoose").DefaultSchemaOptions> & AttendanceDevice & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
