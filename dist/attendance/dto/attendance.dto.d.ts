import { AttendanceStatus } from '../schemas/attendance.schemas';
export declare class CreateShiftDto {
    name: string;
    startTime: string;
    endTime: string;
    graceMinutes?: number;
    halfDayLateMinutes?: number;
    halfDayWorkMinutes?: number;
    latesPerDayDeduction?: number;
    weeklyOffDays?: number[];
    isActive?: boolean;
}
declare const UpdateShiftDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateShiftDto>>;
export declare class UpdateShiftDto extends UpdateShiftDto_base {
}
export declare class CreateHolidayDto {
    date: string;
    name: string;
    branch?: string | null;
}
declare const UpdateHolidayDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateHolidayDto>>;
export declare class UpdateHolidayDto extends UpdateHolidayDto_base {
}
export declare class CreateDeviceDto {
    name: string;
    serialNumber: string;
    branch?: string;
    utcOffsetMinutes?: number;
    isActive?: boolean;
}
declare const UpdateDeviceDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateDeviceDto>>;
export declare class UpdateDeviceDto extends UpdateDeviceDto_base {
}
export declare class ManualPunchDto {
    employee: string;
    time: string;
    note?: string;
}
export declare class ProcessDto {
    from: string;
    to: string;
    branch?: string;
    employee?: string;
}
export declare class ManualAttendanceDto {
    employee: string;
    date: string;
    status: AttendanceStatus;
    checkIn?: string | null;
    checkOut?: string | null;
    note?: string;
}
export declare class UpdateAttendanceDto {
    status?: AttendanceStatus;
    checkIn?: string | null;
    checkOut?: string | null;
    note?: string;
}
export {};
