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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const attendance_service_1 = require("./attendance.service");
const attendance_setup_service_1 = require("./attendance-setup.service");
const attendance_excel_service_1 = require("./attendance-excel.service");
const attendance_dto_1 = require("./dto/attendance.dto");
const decorators_1 = require("../auth/decorators");
const branch_scope_1 = require("../common/branch-scope");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const upload = (0, platform_express_1.FileInterceptor)('file', {
    limits: { fileSize: 5 * 1024 * 1024 },
});
let AttendanceController = class AttendanceController {
    attendance;
    setup;
    excel;
    constructor(attendance, setup, excel) {
        this.attendance = attendance;
        this.setup = setup;
        this.excel = excel;
    }
    createShift(dto) {
        return this.setup.createShift(dto);
    }
    findShifts() {
        return this.setup.findShifts();
    }
    findShift(id) {
        return this.setup.findShift(id);
    }
    updateShift(id, dto) {
        return this.setup.updateShift(id, dto);
    }
    removeShift(id) {
        return this.setup.removeShift(id);
    }
    createHoliday(dto) {
        return this.setup.createHoliday(dto);
    }
    findHolidays(user, year, branch) {
        return this.setup.findHolidays({
            year,
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
        });
    }
    updateHoliday(id, dto) {
        return this.setup.updateHoliday(id, dto);
    }
    async removeHoliday(id) {
        await this.setup.removeHoliday(id);
    }
    createDevice(dto, user) {
        return this.setup.createDevice(dto, (0, branch_scope_1.requireBranch)(user, dto.branch));
    }
    findDevices(user, branch) {
        return this.setup.findDevices((0, branch_scope_1.resolveBranch)(user, branch));
    }
    findDevice(id, user) {
        return this.setup.findDevice(id, (0, branch_scope_1.resolveBranch)(user));
    }
    updateDevice(id, dto, user) {
        return this.setup.updateDevice(id, dto, (0, branch_scope_1.resolveBranch)(user));
    }
    removeDevice(id, user) {
        return this.setup.removeDevice(id, (0, branch_scope_1.resolveBranch)(user));
    }
    manualPunch(dto, user) {
        return this.attendance.manualPunch(dto, user.id, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
    }
    findPunches(user, branch, employee, from, to) {
        return this.attendance.findPunches({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            employee,
            from,
            to,
        });
    }
    removePunch(id, user) {
        return this.attendance.removePunch(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    template() {
        return this.excel.template();
    }
    importPunches(file, user, branch, dryRun) {
        return this.excel.importPunches(file, (0, branch_scope_1.requireBranch)(user, branch), user.id, dryRun === 'true');
    }
    report(user, month, branch) {
        return this.excel.exportMonth(month, (0, branch_scope_1.resolveBranch)(user, branch));
    }
    process(dto, user) {
        return this.attendance.process({
            ...dto,
            branch: (0, branch_scope_1.resolveBranch)(user, dto.branch),
        });
    }
    summary(user, month, branch, employee) {
        return this.attendance.summary(month, {
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            employee,
        });
    }
    findAll(user, branch, employee, from, to, date, status) {
        return this.attendance.findAll({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            employee,
            from: date ?? from,
            to: date ?? to,
            status,
        });
    }
    setManual(dto, user) {
        return this.attendance.setManual(dto, user.id, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
    }
    findOne(id, user) {
        return this.attendance.findOne(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    update(id, dto, user) {
        return this.attendance.update(id, dto, user.id, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
    }
    reset(id, user) {
        return this.attendance.reset(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
};
exports.AttendanceController = AttendanceController;
__decorate([
    (0, common_1.Post)('shifts'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.CreateShiftDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "createShift", null);
__decorate([
    (0, common_1.Get)('shifts'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findShifts", null);
__decorate([
    (0, common_1.Get)('shifts/:id'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findShift", null);
__decorate([
    (0, common_1.Patch)('shifts/:id'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, attendance_dto_1.UpdateShiftDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "updateShift", null);
__decorate([
    (0, common_1.Delete)('shifts/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "removeShift", null);
__decorate([
    (0, common_1.Post)('holidays'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.CreateHolidayDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "createHoliday", null);
__decorate([
    (0, common_1.Get)('holidays'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('year')),
    __param(2, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findHolidays", null);
__decorate([
    (0, common_1.Patch)('holidays/:id'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, attendance_dto_1.UpdateHolidayDto]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "updateHoliday", null);
__decorate([
    (0, common_1.Delete)('holidays/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AttendanceController.prototype, "removeHoliday", null);
__decorate([
    (0, common_1.Post)('devices'),
    (0, decorators_1.RequirePermissions)('attendance.device'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.CreateDeviceDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "createDevice", null);
__decorate([
    (0, common_1.Get)('devices'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findDevices", null);
__decorate([
    (0, common_1.Get)('devices/:id'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findDevice", null);
__decorate([
    (0, common_1.Patch)('devices/:id'),
    (0, decorators_1.RequirePermissions)('attendance.device'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, attendance_dto_1.UpdateDeviceDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "updateDevice", null);
__decorate([
    (0, common_1.Delete)('devices/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('attendance.device'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "removeDevice", null);
__decorate([
    (0, common_1.Post)('punches'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.ManualPunchDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "manualPunch", null);
__decorate([
    (0, common_1.Get)('punches'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('employee')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findPunches", null);
__decorate([
    (0, common_1.Delete)('punches/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "removePunch", null);
__decorate([
    (0, common_1.Get)('excel/template'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "template", null);
__decorate([
    (0, common_1.Post)('excel/import'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    (0, common_1.UseInterceptors)(upload),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('dryRun')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "importPunches", null);
__decorate([
    (0, common_1.Get)('excel/report'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "report", null);
__decorate([
    (0, common_1.Post)('process'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.ProcessDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "process", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('employee')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "summary", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('employee')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __param(5, (0, common_1.Query)('date')),
    __param(6, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [attendance_dto_1.ManualAttendanceDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "setManual", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('attendance.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, attendance_dto_1.UpdateAttendanceDto, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('attendance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], AttendanceController.prototype, "reset", null);
exports.AttendanceController = AttendanceController = __decorate([
    (0, common_1.Controller)('attendance'),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService,
        attendance_setup_service_1.AttendanceSetupService,
        attendance_excel_service_1.AttendanceExcelService])
], AttendanceController);
//# sourceMappingURL=attendance.controller.js.map