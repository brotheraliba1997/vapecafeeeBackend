"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateAttendanceDto = exports.ManualAttendanceDto = exports.ProcessDto = exports.ManualPunchDto = exports.UpdateDeviceDto = exports.CreateDeviceDto = exports.UpdateHolidayDto = exports.CreateHolidayDto = exports.UpdateShiftDto = exports.CreateShiftDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const class_validator_1 = require("class-validator");
const attendance_schemas_1 = require("../schemas/attendance.schemas");
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
class CreateShiftDto {
    name;
    startTime;
    endTime;
    graceMinutes;
    halfDayLateMinutes;
    halfDayWorkMinutes;
    latesPerDayDeduction;
    weeklyOffDays;
    isActive;
}
exports.CreateShiftDto = CreateShiftDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateShiftDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.Matches)(HHMM, { message: 'startTime must be HH:mm, e.g. 10:00' }),
    __metadata("design:type", String)
], CreateShiftDto.prototype, "startTime", void 0);
__decorate([
    (0, class_validator_1.Matches)(HHMM, { message: 'endTime must be HH:mm, e.g. 22:00' }),
    __metadata("design:type", String)
], CreateShiftDto.prototype, "endTime", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(240),
    __metadata("design:type", Number)
], CreateShiftDto.prototype, "graceMinutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateShiftDto.prototype, "halfDayLateMinutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateShiftDto.prototype, "halfDayWorkMinutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateShiftDto.prototype, "latesPerDayDeduction", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMaxSize)(7),
    (0, class_validator_1.IsInt)({ each: true }),
    (0, class_validator_1.Min)(0, { each: true }),
    (0, class_validator_1.Max)(6, { each: true }),
    __metadata("design:type", Array)
], CreateShiftDto.prototype, "weeklyOffDays", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateShiftDto.prototype, "isActive", void 0);
class UpdateShiftDto extends (0, mapped_types_1.PartialType)(CreateShiftDto) {
}
exports.UpdateShiftDto = UpdateShiftDto;
class CreateHolidayDto {
    date;
    name;
    branch;
}
exports.CreateHolidayDto = CreateHolidayDto;
__decorate([
    (0, class_validator_1.Matches)(DAY, { message: 'date must be YYYY-MM-DD' }),
    __metadata("design:type", String)
], CreateHolidayDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateHolidayDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_o, v) => v !== null),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", Object)
], CreateHolidayDto.prototype, "branch", void 0);
class UpdateHolidayDto extends (0, mapped_types_1.PartialType)(CreateHolidayDto) {
}
exports.UpdateHolidayDto = UpdateHolidayDto;
class CreateDeviceDto {
    name;
    serialNumber;
    branch;
    utcOffsetMinutes;
    isActive;
}
exports.CreateDeviceDto = CreateDeviceDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateDeviceDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateDeviceDto.prototype, "serialNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateDeviceDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(-720),
    (0, class_validator_1.Max)(840),
    __metadata("design:type", Number)
], CreateDeviceDto.prototype, "utcOffsetMinutes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateDeviceDto.prototype, "isActive", void 0);
class UpdateDeviceDto extends (0, mapped_types_1.PartialType)(CreateDeviceDto) {
}
exports.UpdateDeviceDto = UpdateDeviceDto;
class ManualPunchDto {
    employee;
    time;
    note;
}
exports.ManualPunchDto = ManualPunchDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], ManualPunchDto.prototype, "employee", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ManualPunchDto.prototype, "time", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ManualPunchDto.prototype, "note", void 0);
class ProcessDto {
    from;
    to;
    branch;
    employee;
}
exports.ProcessDto = ProcessDto;
__decorate([
    (0, class_validator_1.Matches)(DAY, { message: 'from must be YYYY-MM-DD' }),
    __metadata("design:type", String)
], ProcessDto.prototype, "from", void 0);
__decorate([
    (0, class_validator_1.Matches)(DAY, { message: 'to must be YYYY-MM-DD' }),
    __metadata("design:type", String)
], ProcessDto.prototype, "to", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], ProcessDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], ProcessDto.prototype, "employee", void 0);
const STATUSES = Object.values(attendance_schemas_1.AttendanceStatus);
class ManualAttendanceDto {
    employee;
    date;
    status;
    checkIn;
    checkOut;
    note;
}
exports.ManualAttendanceDto = ManualAttendanceDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], ManualAttendanceDto.prototype, "employee", void 0);
__decorate([
    (0, class_validator_1.Matches)(DAY, { message: 'date must be YYYY-MM-DD' }),
    __metadata("design:type", String)
], ManualAttendanceDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsIn)(STATUSES),
    __metadata("design:type", String)
], ManualAttendanceDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_o, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], ManualAttendanceDto.prototype, "checkIn", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_o, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], ManualAttendanceDto.prototype, "checkOut", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ManualAttendanceDto.prototype, "note", void 0);
class UpdateAttendanceDto {
    status;
    checkIn;
    checkOut;
    note;
}
exports.UpdateAttendanceDto = UpdateAttendanceDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(STATUSES),
    __metadata("design:type", String)
], UpdateAttendanceDto.prototype, "status", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_o, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], UpdateAttendanceDto.prototype, "checkIn", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.ValidateIf)((_o, v) => v !== null),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", Object)
], UpdateAttendanceDto.prototype, "checkOut", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateAttendanceDto.prototype, "note", void 0);
//# sourceMappingURL=attendance.dto.js.map