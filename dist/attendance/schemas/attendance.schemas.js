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
exports.AttendanceSchema = exports.Attendance = exports.AttendanceStatus = exports.PunchSchema = exports.Punch = exports.PunchSource = exports.AttendanceDeviceSchema = exports.AttendanceDevice = exports.HolidaySchema = exports.Holiday = exports.ShiftSchema = exports.Shift = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Shift = class Shift {
    name;
    startTime;
    endTime;
    graceMinutes;
    halfDayLateMinutes;
    halfDayWorkMinutes;
    latesPerDayDeduction;
    weeklyOffDays;
    isActive;
};
exports.Shift = Shift;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true }),
    __metadata("design:type", String)
], Shift.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Shift.prototype, "startTime", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Shift.prototype, "endTime", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 15 }),
    __metadata("design:type", Number)
], Shift.prototype, "graceMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Shift.prototype, "halfDayLateMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Shift.prototype, "halfDayWorkMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Shift.prototype, "latesPerDayDeduction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Number], default: [] }),
    __metadata("design:type", Array)
], Shift.prototype, "weeklyOffDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Shift.prototype, "isActive", void 0);
exports.Shift = Shift = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Shift);
exports.ShiftSchema = mongoose_1.SchemaFactory.createForClass(Shift);
let Holiday = class Holiday {
    date;
    name;
    branch;
};
exports.Holiday = Holiday;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], Holiday.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Holiday.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Branch', default: null }),
    __metadata("design:type", Object)
], Holiday.prototype, "branch", void 0);
exports.Holiday = Holiday = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Holiday);
exports.HolidaySchema = mongoose_1.SchemaFactory.createForClass(Holiday);
exports.HolidaySchema.index({ date: 1, branch: 1 }, { unique: true });
let AttendanceDevice = class AttendanceDevice {
    name;
    serialNumber;
    branch;
    utcOffsetMinutes;
    isActive;
    lastSeenAt;
    lastPunchAt;
};
exports.AttendanceDevice = AttendanceDevice;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], AttendanceDevice.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true }),
    __metadata("design:type", String)
], AttendanceDevice.prototype, "serialNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], AttendanceDevice.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 300 }),
    __metadata("design:type", Number)
], AttendanceDevice.prototype, "utcOffsetMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], AttendanceDevice.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], AttendanceDevice.prototype, "lastSeenAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], AttendanceDevice.prototype, "lastPunchAt", void 0);
exports.AttendanceDevice = AttendanceDevice = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], AttendanceDevice);
exports.AttendanceDeviceSchema = mongoose_1.SchemaFactory.createForClass(AttendanceDevice);
var PunchSource;
(function (PunchSource) {
    PunchSource["Device"] = "device";
    PunchSource["Excel"] = "excel";
    PunchSource["Manual"] = "manual";
})(PunchSource || (exports.PunchSource = PunchSource = {}));
let Punch = class Punch {
    branch;
    deviceUserId;
    employee;
    time;
    source;
    device;
    state;
    verifyMode;
    note;
    addedBy;
};
exports.Punch = Punch;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Punch.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: null }),
    __metadata("design:type", Object)
], Punch.prototype, "deviceUserId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Employee', default: null }),
    __metadata("design:type", Object)
], Punch.prototype, "employee", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], Punch.prototype, "time", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PunchSource, required: true }),
    __metadata("design:type", String)
], Punch.prototype, "source", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'AttendanceDevice' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Punch.prototype, "device", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Punch.prototype, "state", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Punch.prototype, "verifyMode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Punch.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Punch.prototype, "addedBy", void 0);
exports.Punch = Punch = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Punch);
exports.PunchSchema = mongoose_1.SchemaFactory.createForClass(Punch);
exports.PunchSchema.index({ branch: 1, deviceUserId: 1, time: 1 }, {
    unique: true,
    partialFilterExpression: { deviceUserId: { $type: 'string' } },
});
exports.PunchSchema.index({ employee: 1, time: 1 });
var AttendanceStatus;
(function (AttendanceStatus) {
    AttendanceStatus["Present"] = "present";
    AttendanceStatus["Late"] = "late";
    AttendanceStatus["HalfDay"] = "half_day";
    AttendanceStatus["Absent"] = "absent";
    AttendanceStatus["Leave"] = "leave";
    AttendanceStatus["Holiday"] = "holiday";
    AttendanceStatus["WeeklyOff"] = "weekly_off";
})(AttendanceStatus || (exports.AttendanceStatus = AttendanceStatus = {}));
let Attendance = class Attendance {
    employee;
    branch;
    date;
    status;
    checkIn;
    checkOut;
    workedMinutes;
    lateMinutes;
    earlyLeaveMinutes;
    overtimeMinutes;
    missingCheckOut;
    workedOnOffDay;
    shift;
    leaveTypeName;
    holidayName;
    isManual;
    note;
    editedBy;
};
exports.Attendance = Attendance;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Attendance.prototype, "employee", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Attendance.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], Attendance.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: AttendanceStatus, required: true, index: true }),
    __metadata("design:type", String)
], Attendance.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, default: null }),
    __metadata("design:type", Object)
], Attendance.prototype, "checkIn", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, default: null }),
    __metadata("design:type", Object)
], Attendance.prototype, "checkOut", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Attendance.prototype, "workedMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Attendance.prototype, "lateMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Attendance.prototype, "earlyLeaveMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Attendance.prototype, "overtimeMinutes", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], Attendance.prototype, "missingCheckOut", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], Attendance.prototype, "workedOnOffDay", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Shift' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Attendance.prototype, "shift", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Attendance.prototype, "leaveTypeName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Attendance.prototype, "holidayName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], Attendance.prototype, "isManual", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Attendance.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Attendance.prototype, "editedBy", void 0);
exports.Attendance = Attendance = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Attendance);
exports.AttendanceSchema = mongoose_1.SchemaFactory.createForClass(Attendance);
exports.AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
//# sourceMappingURL=attendance.schemas.js.map