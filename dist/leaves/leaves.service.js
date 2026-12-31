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
exports.LeavesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const leave_schema_1 = require("./schemas/leave.schema");
const employees_service_1 = require("../employees/employees.service");
const branch_scope_1 = require("../common/branch-scope");
const dates_1 = require("../common/dates");
const ACTIVE = [leave_schema_1.LeaveStatus.Pending, leave_schema_1.LeaveStatus.Approved];
let LeavesService = class LeavesService {
    typeModel;
    requestModel;
    employees;
    constructor(typeModel, requestModel, employees) {
        this.typeModel = typeModel;
        this.requestModel = requestModel;
        this.employees = employees;
    }
    async createType(dto) {
        try {
            return await this.typeModel.create(dto);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findTypes() {
        return this.typeModel.find().sort({ name: 1 }).exec();
    }
    async updateType(id, dto) {
        try {
            const t = await this.typeModel
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!t)
                throw new common_1.NotFoundException(`Leave type ${id} not found`);
            return t;
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    async apply(dto, user, canManage) {
        const employee = await this.resolveEmployee(dto.employee, user, canManage);
        const type = await this.typeModel.findById(dto.leaveType).exec();
        if (!type || !type.isActive) {
            throw new common_1.NotFoundException('Leave type not found or inactive');
        }
        const fromDate = (0, dates_1.parseDay)(dto.fromDate, 'fromDate');
        const toDate = (0, dates_1.parseDay)(dto.toDate, 'toDate');
        if (toDate < fromDate) {
            throw new common_1.BadRequestException('toDate must be on or after fromDate');
        }
        if (fromDate.getUTCFullYear() !== toDate.getUTCFullYear()) {
            throw new common_1.BadRequestException('A leave cannot cross into the next year; split it into two requests');
        }
        const days = (0, dates_1.daysInclusive)(fromDate, toDate);
        const overlap = await this.requestModel
            .exists({
            employee: employee._id,
            status: { $in: ACTIVE },
            fromDate: { $lte: toDate },
            toDate: { $gte: fromDate },
        })
            .exec();
        if (overlap) {
            throw new common_1.ConflictException('There is already a pending or approved leave on these dates');
        }
        if (type.yearlyQuota != null) {
            const used = await this.usedDays(employee._id, type._id, fromDate.getUTCFullYear());
            const remaining = type.yearlyQuota - used;
            if (days > remaining) {
                throw new common_1.BadRequestException(`Only ${remaining} day(s) of ${type.name} left this year (requested ${days})`);
            }
        }
        const leave = await this.requestModel.create({
            employee: employee._id,
            branch: employee.branch,
            leaveType: type._id,
            fromDate,
            toDate,
            days,
            reason: dto.reason,
            appliedBy: user.id,
        });
        return this.findOne(leave.id, user, true);
    }
    async findAll(query, user, canReadAll) {
        const filter = {};
        if (canReadAll) {
            const branch = (0, branch_scope_1.resolveBranch)(user, query.branch);
            if (branch)
                filter.branch = branch;
            if (query.employee)
                filter.employee = query.employee;
        }
        else {
            const own = await this.employees.findByUser(user.id);
            if (!own)
                return [];
            filter.employee = own._id;
        }
        if (query.status)
            filter.status = query.status;
        if (query.year) {
            const y = Number(query.year);
            filter.fromDate = {
                $gte: new Date(Date.UTC(y, 0, 1)),
                $lte: new Date(Date.UTC(y, 11, 31)),
            };
        }
        return this.requestModel
            .find(filter)
            .populate('employee', 'name designation')
            .populate('leaveType', 'name isPaid')
            .populate('reviewedBy', 'name')
            .sort({ fromDate: -1 })
            .exec();
    }
    async findOne(id, user, canReadAll) {
        const leave = await this.getVisible(id, user, canReadAll);
        await leave.populate([
            { path: 'employee', select: 'name designation' },
            { path: 'leaveType', select: 'name isPaid' },
            { path: 'reviewedBy', select: 'name' },
        ]);
        return leave;
    }
    async review(id, dto, user) {
        const leave = await this.getVisible(id, user, true);
        if (leave.status !== leave_schema_1.LeaveStatus.Pending) {
            throw new common_1.BadRequestException(`This leave is already ${leave.status}`);
        }
        leave.status = dto.status;
        leave.reviewedBy = new mongoose_2.Types.ObjectId(user.id);
        leave.reviewedAt = new Date();
        leave.reviewNote = dto.note;
        await leave.save();
        return this.findOne(id, user, true);
    }
    async cancel(id, user, canManage) {
        const leave = await this.getVisible(id, user, canManage);
        const allowed = canManage
            ? ACTIVE.includes(leave.status)
            : leave.status === leave_schema_1.LeaveStatus.Pending;
        if (!allowed) {
            throw new common_1.BadRequestException(`A ${leave.status} leave cannot be cancelled`);
        }
        leave.status = leave_schema_1.LeaveStatus.Cancelled;
        await leave.save();
        return this.findOne(id, user, canManage);
    }
    async balance(employeeId, year, user, canReadAll) {
        const employee = await this.resolveEmployee(employeeId, user, canReadAll);
        const types = await this.typeModel.find({ isActive: true }).exec();
        const result = [];
        for (const t of types) {
            const used = await this.usedDays(employee._id, t._id, year, [
                leave_schema_1.LeaveStatus.Approved,
            ]);
            const pending = await this.usedDays(employee._id, t._id, year, [
                leave_schema_1.LeaveStatus.Pending,
            ]);
            result.push({
                leaveType: { _id: t._id, name: t.name, isPaid: t.isPaid },
                quota: t.yearlyQuota,
                used,
                pending,
                remaining: t.yearlyQuota == null ? null : t.yearlyQuota - used - pending,
            });
        }
        return {
            employee: { _id: employee._id, name: employee.name },
            year,
            balances: result,
        };
    }
    async unpaidDaysInMonth(employee, month) {
        const { start, end } = (0, dates_1.monthBounds)(month);
        const unpaidTypes = await this.typeModel.find({ isPaid: false }).exec();
        if (!unpaidTypes.length)
            return 0;
        const leaves = await this.requestModel
            .find({
            employee,
            status: leave_schema_1.LeaveStatus.Approved,
            leaveType: { $in: unpaidTypes.map((t) => t._id) },
            fromDate: { $lte: end },
            toDate: { $gte: start },
        })
            .exec();
        return leaves.reduce((sum, l) => sum + (0, dates_1.overlapDays)(l.fromDate, l.toDate, start, end), 0);
    }
    async usedDays(employee, leaveType, year, statuses = ACTIVE) {
        const [row] = await this.requestModel
            .aggregate([
            {
                $match: {
                    employee,
                    leaveType,
                    status: { $in: statuses },
                    fromDate: {
                        $gte: new Date(Date.UTC(year, 0, 1)),
                        $lte: new Date(Date.UTC(year, 11, 31)),
                    },
                },
            },
            { $group: { _id: null, days: { $sum: '$days' } } },
        ])
            .exec();
        return row?.days ?? 0;
    }
    async getVisible(id, user, canReadAll) {
        const leave = await this.requestModel.findById(id).exec();
        let visible = !!leave;
        if (leave && canReadAll) {
            visible = !user.branch || String(leave.branch) === user.branch.id;
        }
        else if (leave) {
            const own = await this.employees.findByUser(user.id);
            visible = !!own && own._id.equals(leave.employee);
        }
        if (!visible)
            throw new common_1.NotFoundException(`Leave ${id} not found`);
        return leave;
    }
    async resolveEmployee(employeeId, user, canActForOthers) {
        const own = await this.employees.findByUser(user.id);
        if (!employeeId || (own && own.id === employeeId)) {
            if (!own) {
                throw new common_1.BadRequestException('Your login is not linked to an employee; pass "employee"');
            }
            return own;
        }
        if (!canActForOthers) {
            throw new common_1.ForbiddenException('You can only do this for yourself');
        }
        return this.employees.getOwned(employeeId, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
    }
};
exports.LeavesService = LeavesService;
exports.LeavesService = LeavesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(leave_schema_1.LeaveType.name)),
    __param(1, (0, mongoose_1.InjectModel)(leave_schema_1.LeaveRequest.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        employees_service_1.EmployeesService])
], LeavesService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A leave type with this name already exists');
    }
    return err;
}
//# sourceMappingURL=leaves.service.js.map