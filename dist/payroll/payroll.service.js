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
exports.PayrollService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const payslip_schema_1 = require("./schemas/payslip.schema");
const employees_service_1 = require("../employees/employees.service");
const leaves_service_1 = require("../leaves/leaves.service");
const loans_service_1 = require("../loans/loans.service");
const attendance_service_1 = require("../attendance/attendance.service");
const build_line_items_1 = require("../common/build-line-items");
const dates_1 = require("../common/dates");
let PayrollService = class PayrollService {
    payslipModel;
    employees;
    leaves;
    loans;
    attendance;
    constructor(payslipModel, employees, leaves, loans, attendance) {
        this.payslipModel = payslipModel;
        this.employees = employees;
        this.leaves = leaves;
        this.loans = loans;
        this.attendance = attendance;
    }
    async generate(month, branch) {
        const { start, end } = (0, dates_1.monthBounds)(month);
        const staff = await this.employees.findForPayroll(start, end, branch);
        const existing = await this.payslipModel
            .find({ month, employee: { $in: staff.map((e) => e._id) } })
            .select('employee')
            .exec();
        const done = new Set(existing.map((p) => String(p.employee)));
        let created = 0;
        for (const employee of staff) {
            if (done.has(employee.id))
                continue;
            const figures = await this.calculate(employee, month, {
                allowance: 0,
                bonus: 0,
                otherDeduction: 0,
            });
            await this.payslipModel.create({
                employee: employee._id,
                branch: employee.branch,
                month,
                ...figures,
            });
            created++;
        }
        return {
            month,
            created,
            skipped: staff.length - created,
            payslips: await this.findAll({ month, branch }),
        };
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.month)
            filter.month = query.month;
        if (query.status)
            filter.status = query.status;
        if (query.employee)
            filter.employee = query.employee;
        return this.payslipModel
            .find(filter)
            .populate('employee', 'name designation')
            .populate('branch', 'name code')
            .sort({ month: -1 })
            .exec();
    }
    async getOwned(id, scope) {
        const p = await this.payslipModel.findById(id).exec();
        if (!p || (scope.branch && String(p.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Payslip ${id} not found`);
        }
        return p;
    }
    async findOne(id, scope) {
        const p = await this.getOwned(id, scope);
        await p.populate([
            { path: 'employee', select: 'name designation cnic phone' },
            { path: 'branch', select: 'name code' },
        ]);
        return p;
    }
    async update(id, dto, scope) {
        const p = await this.getDraft(id, scope);
        await this.recalculate(p, {
            allowance: dto.allowance ?? p.allowance,
            bonus: dto.bonus ?? p.bonus,
            otherDeduction: dto.otherDeduction ?? p.otherDeduction,
        });
        if (dto.note !== undefined)
            p.note = dto.note;
        await p.save();
        return this.findOne(id, scope);
    }
    async refresh(id, scope) {
        const p = await this.getDraft(id, scope);
        await this.recalculate(p, p);
        await p.save();
        return this.findOne(id, scope);
    }
    async pay(id, scope) {
        const p = await this.getDraft(id, scope);
        await this.recalculate(p, p);
        const applied = [];
        for (const d of p.loanDeductions) {
            const amount = await this.loans.deductFromPayroll(d.loan, d.amount, p._id);
            if (amount > 0)
                applied.push({ ...d, amount });
        }
        const loanTotal = (0, build_line_items_1.round2)(applied.reduce((s, d) => s + d.amount, 0));
        p.netSalary = (0, build_line_items_1.round2)(p.netSalary + p.loanDeductionTotal - loanTotal);
        p.loanDeductions = applied;
        p.loanDeductionTotal = loanTotal;
        p.status = payslip_schema_1.PayslipStatus.Paid;
        p.paidAt = new Date();
        await p.save();
        return this.findOne(id, scope);
    }
    async revert(id, scope) {
        const p = await this.getOwned(id, scope);
        if (p.status !== payslip_schema_1.PayslipStatus.Paid) {
            throw new common_1.BadRequestException('Only a paid payslip can be reverted');
        }
        for (const d of p.loanDeductions) {
            await this.loans.reversePayrollDeduction(d.loan, p._id);
        }
        p.status = payslip_schema_1.PayslipStatus.Draft;
        p.paidAt = undefined;
        await p.save();
        return this.findOne(id, scope);
    }
    async remove(id, scope) {
        const p = await this.getDraft(id, scope);
        await p.deleteOne();
    }
    async getDraft(id, scope) {
        const p = await this.getOwned(id, scope);
        if (p.status !== payslip_schema_1.PayslipStatus.Draft) {
            throw new common_1.BadRequestException('This payslip is already paid; revert it first to change it');
        }
        return p;
    }
    async recalculate(p, manual) {
        const employee = await this.employees.getOwned(String(p.employee), {});
        p.set(await this.calculate(employee, p.month, manual));
    }
    async calculate(employee, month, manual) {
        const { end } = (0, dates_1.monthBounds)(month);
        const daysInMonth = end.getUTCDate();
        const basicSalary = employee.monthlySalary;
        const dailyRate = basicSalary / daysInMonth;
        const grossSalary = (0, build_line_items_1.round2)(basicSalary + manual.allowance + manual.bonus);
        let basicLeft = basicSalary;
        const cut = (days) => {
            const amount = (0, build_line_items_1.round2)(Math.min(basicLeft, dailyRate * days));
            basicLeft = (0, build_line_items_1.round2)(basicLeft - amount);
            return amount;
        };
        const unpaidLeaveDays = await this.leaves.unpaidDaysInMonth(employee._id, month);
        const leaveDeduction = cut(unpaidLeaveDays);
        const att = await this.attendance.monthTotals(employee._id, month);
        const absentDays = att?.absentDays ?? 0;
        const halfDays = att?.halfDays ?? 0;
        const lateDeductionDays = att?.lateDeductionDays ?? 0;
        const attendanceDeduction = cut(absentDays + halfDays / 2 + lateDeductionDays);
        const daysNotEmployed = employee.leftDate && employee.leftDate < end
            ? Math.round((end.getTime() - employee.leftDate.getTime()) / 86400000)
            : 0;
        const notEmployedDeduction = cut(daysNotEmployed);
        let available = Math.max(0, (0, build_line_items_1.round2)(grossSalary -
            leaveDeduction -
            attendanceDeduction -
            notEmployedDeduction -
            manual.otherDeduction));
        const loanDeductions = [];
        for (const loan of await this.loans.findActiveForEmployee(employee._id)) {
            const due = Math.min(loan.installmentAmount, (0, build_line_items_1.round2)(loan.amount - loan.repaid));
            const take = (0, build_line_items_1.round2)(Math.min(due, available));
            if (take <= 0)
                continue;
            loanDeductions.push({
                loan: loan._id,
                loanNo: loan.loanNo,
                type: loan.type,
                amount: take,
            });
            available = (0, build_line_items_1.round2)(available - take);
        }
        return {
            basicSalary,
            allowance: manual.allowance,
            bonus: manual.bonus,
            grossSalary,
            unpaidLeaveDays,
            leaveDeduction,
            absentDays,
            halfDays,
            lateCount: att?.lateCount ?? 0,
            lateDeductionDays,
            attendanceDeduction,
            daysNotEmployed,
            notEmployedDeduction,
            otherDeduction: manual.otherDeduction,
            loanDeductions,
            loanDeductionTotal: (0, build_line_items_1.round2)(loanDeductions.reduce((s, d) => s + d.amount, 0)),
            netSalary: available,
        };
    }
};
exports.PayrollService = PayrollService;
exports.PayrollService = PayrollService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(payslip_schema_1.Payslip.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        employees_service_1.EmployeesService,
        leaves_service_1.LeavesService,
        loans_service_1.LoansService,
        attendance_service_1.AttendanceService])
], PayrollService);
//# sourceMappingURL=payroll.service.js.map