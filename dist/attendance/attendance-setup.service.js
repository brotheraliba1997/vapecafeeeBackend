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
exports.AttendanceSetupService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const attendance_schemas_1 = require("./schemas/attendance.schemas");
const employee_schema_1 = require("../employees/schemas/employee.schema");
const branches_service_1 = require("../branches/branches.service");
let AttendanceSetupService = class AttendanceSetupService {
    shiftModel;
    holidayModel;
    deviceModel;
    employeeModel;
    branches;
    constructor(shiftModel, holidayModel, deviceModel, employeeModel, branches) {
        this.shiftModel = shiftModel;
        this.holidayModel = holidayModel;
        this.deviceModel = deviceModel;
        this.employeeModel = employeeModel;
        this.branches = branches;
    }
    async createShift(dto) {
        try {
            return await this.shiftModel.create(dto);
        }
        catch (err) {
            throw duplicate(err, 'A shift with this name already exists');
        }
    }
    findShifts() {
        return this.shiftModel.find().sort({ name: 1 }).exec();
    }
    async findShift(id) {
        const s = await this.shiftModel.findById(id).exec();
        if (!s)
            throw new common_1.NotFoundException(`Shift ${id} not found`);
        return s;
    }
    async updateShift(id, dto) {
        const s = await this.findShift(id);
        s.set(dto);
        try {
            return await s.save();
        }
        catch (err) {
            throw duplicate(err, 'A shift with this name already exists');
        }
    }
    async removeShift(id) {
        const used = await this.employeeModel.countDocuments({ shift: id }).exec();
        if (used) {
            throw new common_1.BadRequestException(`${used} employee(s) use this shift; move them to another shift or deactivate it`);
        }
        const res = await this.shiftModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`Shift ${id} not found`);
    }
    async createHoliday(dto) {
        if (dto.branch)
            await this.branches.findOne(dto.branch);
        try {
            return await this.holidayModel.create({
                ...dto,
                branch: dto.branch ?? null,
            });
        }
        catch (err) {
            throw duplicate(err, 'There is already a holiday on this date');
        }
    }
    findHolidays(query) {
        const filter = {};
        if (query.year) {
            if (!/^\d{4}$/.test(query.year)) {
                throw new common_1.BadRequestException('"year" must look like 2026');
            }
            filter.date = {
                $gte: `${query.year}-01-01`,
                $lte: `${query.year}-12-31`,
            };
        }
        if (query.branch)
            filter.$or = [{ branch: null }, { branch: query.branch }];
        return this.holidayModel
            .find(filter)
            .populate('branch', 'name code')
            .sort({ date: 1 })
            .exec();
    }
    async updateHoliday(id, dto) {
        const h = await this.holidayModel.findById(id).exec();
        if (!h)
            throw new common_1.NotFoundException(`Holiday ${id} not found`);
        if (dto.branch)
            await this.branches.findOne(dto.branch);
        h.set(dto);
        try {
            return await h.save();
        }
        catch (err) {
            throw duplicate(err, 'There is already a holiday on this date');
        }
    }
    async removeHoliday(id) {
        const res = await this.holidayModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`Holiday ${id} not found`);
        return res;
    }
    async holidayMap(from, to, branch) {
        const rows = await this.holidayModel
            .find({
            date: { $gte: from, $lte: to },
            $or: [{ branch: null }, { branch }],
        })
            .exec();
        return new Map(rows.map((h) => [h.date, h.name]));
    }
    async createDevice(dto, branch) {
        await this.branches.findActiveOrFail(branch);
        try {
            return await this.deviceModel.create({ ...dto, branch });
        }
        catch (err) {
            throw duplicate(err, 'A machine with this serial number already exists');
        }
    }
    findDevices(branch) {
        return this.deviceModel
            .find(branch ? { branch } : {})
            .populate('branch', 'name code')
            .sort({ name: 1 })
            .exec();
    }
    async findDevice(id, branch) {
        const d = await this.deviceModel.findById(id).exec();
        if (!d || (branch && String(d.branch) !== branch)) {
            throw new common_1.NotFoundException(`Machine ${id} not found`);
        }
        return d;
    }
    async updateDevice(id, dto, branch) {
        const d = await this.findDevice(id, branch);
        if (dto.branch) {
            if (branch && dto.branch !== branch) {
                throw new common_1.NotFoundException(`Branch ${dto.branch} not found`);
            }
            await this.branches.findActiveOrFail(dto.branch);
        }
        d.set(dto);
        try {
            return await d.save();
        }
        catch (err) {
            throw duplicate(err, 'A machine with this serial number already exists');
        }
    }
    async removeDevice(id, branch) {
        const d = await this.findDevice(id, branch);
        await d.deleteOne();
    }
    findActiveDeviceBySerial(serialNumber) {
        return this.deviceModel
            .findOne({ serialNumber: serialNumber.trim(), isActive: true })
            .exec();
    }
};
exports.AttendanceSetupService = AttendanceSetupService;
exports.AttendanceSetupService = AttendanceSetupService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(attendance_schemas_1.Shift.name)),
    __param(1, (0, mongoose_1.InjectModel)(attendance_schemas_1.Holiday.name)),
    __param(2, (0, mongoose_1.InjectModel)(attendance_schemas_1.AttendanceDevice.name)),
    __param(3, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        branches_service_1.BranchesService])
], AttendanceSetupService);
function duplicate(err, message) {
    return err?.code === 11000
        ? new common_1.ConflictException(message)
        : err;
}
//# sourceMappingURL=attendance-setup.service.js.map