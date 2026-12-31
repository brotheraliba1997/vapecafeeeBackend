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
exports.EmployeesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const employee_schema_1 = require("./schemas/employee.schema");
const branches_service_1 = require("../branches/branches.service");
const escape_regex_1 = require("../common/escape-regex");
let EmployeesService = class EmployeesService {
    employeeModel;
    branches;
    constructor(employeeModel, branches) {
        this.employeeModel = employeeModel;
        this.branches = branches;
    }
    async create(dto, branch) {
        await this.branches.findActiveOrFail(branch);
        await this.checkShift(dto.shift);
        try {
            const e = await this.employeeModel.create({ ...dto, branch });
            return this.findOne(e.id, {});
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.status) {
            if (!Object.values(employee_schema_1.EmploymentStatus).includes(query.status)) {
                throw new common_1.BadRequestException('"status" must be active, resigned or terminated');
            }
            filter.employmentStatus = query.status;
        }
        if (query.active === 'true')
            filter.isActive = true;
        if (query.active === 'false')
            filter.isActive = false;
        if (query.search) {
            const rx = new RegExp((0, escape_regex_1.escapeRegex)(query.search), 'i');
            filter.$or = [{ name: rx }, { phone: rx }, { cnic: rx }];
        }
        return this.employeeModel
            .find(filter)
            .populate('branch', 'name code')
            .populate('user', 'name email')
            .populate('shift', 'name startTime endTime')
            .sort({ name: 1 })
            .exec();
    }
    async getOwned(id, scope) {
        const e = await this.employeeModel.findById(id).exec();
        if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Employee ${id} not found`);
        }
        return e;
    }
    async findOne(id, scope) {
        const e = await this.getOwned(id, scope);
        await e.populate([
            { path: 'branch', select: 'name code' },
            { path: 'user', select: 'name email' },
            { path: 'shift', select: 'name startTime endTime' },
        ]);
        return e;
    }
    async update(id, dto, scope) {
        const e = await this.getOwned(id, scope);
        if (dto.branch) {
            if (scope.branch && dto.branch !== scope.branch) {
                throw new common_1.NotFoundException(`Branch ${dto.branch} not found`);
            }
            await this.branches.findActiveOrFail(dto.branch);
        }
        await this.checkShift(dto.shift);
        if (dto.isActive === true &&
            e.employmentStatus !== employee_schema_1.EmploymentStatus.Active) {
            throw new common_1.BadRequestException('This employee has left the company; use POST /employees/:id/rejoin');
        }
        e.set(dto);
        try {
            await e.save();
        }
        catch (err) {
            throw mapDuplicate(err);
        }
        return this.findOne(id, scope);
    }
    async exit(id, dto, scope) {
        const e = await this.getOwned(id, scope);
        const leftDate = new Date(dto.leftDate.slice(0, 10) + 'T00:00:00.000Z');
        if (leftDate < e.joinDate) {
            throw new common_1.BadRequestException('Left date is before the join date');
        }
        e.set({
            employmentStatus: dto.status,
            leftDate,
            leftReason: dto.reason,
            isActive: false,
        });
        await e.save();
        return this.findOne(id, scope);
    }
    async rejoin(id, scope) {
        const e = await this.getOwned(id, scope);
        e.set({
            employmentStatus: employee_schema_1.EmploymentStatus.Active,
            leftDate: null,
            leftReason: undefined,
            isActive: true,
        });
        await e.save();
        return this.findOne(id, scope);
    }
    async checkShift(shift) {
        if (!shift)
            return;
        const exists = await this.employeeModel.db
            .model('Shift')
            .exists({ _id: shift })
            .exec();
        if (!exists)
            throw new common_1.NotFoundException(`Shift ${shift} not found`);
    }
    findByUser(userId) {
        return this.employeeModel.findOne({ user: userId, isActive: true }).exec();
    }
    findForPayroll(monthStart, monthEnd, branch) {
        const filter = {
            joinDate: { $lte: monthEnd },
            $or: [
                { isActive: true },
                {
                    employmentStatus: { $ne: employee_schema_1.EmploymentStatus.Active },
                    leftDate: { $gte: monthStart },
                },
            ],
        };
        if (branch)
            filter.branch = branch;
        return this.employeeModel.find(filter).exec();
    }
};
exports.EmployeesService = EmployeesService;
exports.EmployeesService = EmployeesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        branches_service_1.BranchesService])
], EmployeesService);
function mapDuplicate(err) {
    const e = err;
    if (e?.code === 11000) {
        return new common_1.ConflictException(e.keyPattern?.deviceUserId
            ? 'Another employee in this branch already has this machine ID'
            : 'That login account is already linked to another employee');
    }
    return err;
}
//# sourceMappingURL=employees.service.js.map