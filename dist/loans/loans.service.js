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
exports.LoansService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const loan_schema_1 = require("./schemas/loan.schema");
const employees_service_1 = require("../employees/employees.service");
const counter_service_1 = require("../common/counter.service");
const build_line_items_1 = require("../common/build-line-items");
let LoansService = class LoansService {
    loanModel;
    employees;
    counter;
    constructor(loanModel, employees, counter) {
        this.loanModel = loanModel;
        this.employees = employees;
        this.counter = counter;
    }
    async create(dto, scope, userId) {
        const employee = await this.employees.getOwned(dto.employee, scope);
        if (!employee.isActive) {
            throw new common_1.BadRequestException('Employee is inactive');
        }
        let installmentAmount = dto.amount;
        if (dto.type === loan_schema_1.LoanType.Loan) {
            if (!dto.installmentAmount) {
                throw new common_1.BadRequestException('"installmentAmount" (monthly deduction) is required for a loan');
            }
            if (dto.installmentAmount > dto.amount) {
                throw new common_1.BadRequestException('Installment cannot exceed the loan amount');
            }
            installmentAmount = dto.installmentAmount;
        }
        const prefix = dto.type === loan_schema_1.LoanType.Loan ? 'LON' : 'ADV';
        const loan = await this.loanModel.create({
            ...dto,
            installmentAmount,
            loanNo: await this.counter.next(prefix),
            branch: employee.branch,
            createdBy: userId,
        });
        return this.findOne(loan.id, scope);
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.type)
            filter.type = query.type;
        if (query.status)
            filter.status = query.status;
        if (query.employee)
            filter.employee = query.employee;
        return this.loanModel
            .find(filter)
            .select('-repayments')
            .populate('employee', 'name designation')
            .populate('branch', 'name code')
            .sort({ date: -1 })
            .exec();
    }
    async getOwned(id, scope) {
        const loan = await this.loanModel.findById(id).exec();
        if (!loan || (scope.branch && String(loan.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Loan ${id} not found`);
        }
        return loan;
    }
    async findOne(id, scope) {
        const loan = await this.getOwned(id, scope);
        await loan.populate([
            { path: 'employee', select: 'name designation' },
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
        return loan;
    }
    async addManualRepayment(id, dto, scope) {
        const loan = await this.getOwned(id, scope);
        await this.applyRepayment(loan, {
            amount: dto.amount,
            date: dto.date ? new Date(dto.date) : new Date(),
            source: 'manual',
            note: dto.note,
        });
        return this.findOne(id, scope);
    }
    async remove(id, scope) {
        const loan = await this.getOwned(id, scope);
        if (loan.repayments.length) {
            throw new common_1.BadRequestException('This loan already has repayments and cannot be deleted');
        }
        await loan.deleteOne();
    }
    findActiveForEmployee(employee) {
        return this.loanModel
            .find({ employee, status: loan_schema_1.LoanStatus.Active })
            .sort({ type: 1, date: 1 })
            .exec();
    }
    async deductFromPayroll(loanId, amount, payslip) {
        const loan = await this.loanModel.findById(loanId).exec();
        if (!loan || loan.status !== loan_schema_1.LoanStatus.Active)
            return 0;
        const applied = Math.min(amount, (0, build_line_items_1.round2)(loan.amount - loan.repaid));
        if (applied <= 0)
            return 0;
        await this.applyRepayment(loan, {
            amount: applied,
            date: new Date(),
            source: 'payroll',
            payslip,
        });
        return applied;
    }
    async reversePayrollDeduction(loanId, payslip) {
        const loan = await this.loanModel.findById(loanId).exec();
        if (!loan)
            return;
        const removed = loan.repayments.filter((r) => r.payslip?.equals(payslip));
        if (!removed.length)
            return;
        loan.repayments = loan.repayments.filter((r) => !r.payslip?.equals(payslip));
        loan.repaid = (0, build_line_items_1.round2)(loan.repaid - removed.reduce((s, r) => s + r.amount, 0));
        loan.status = loan_schema_1.LoanStatus.Active;
        await loan.save();
    }
    async applyRepayment(loan, r) {
        if (loan.status === loan_schema_1.LoanStatus.Closed) {
            throw new common_1.BadRequestException('This loan is already fully repaid');
        }
        const remaining = (0, build_line_items_1.round2)(loan.amount - loan.repaid);
        if (r.amount > remaining) {
            throw new common_1.BadRequestException(`Repayment exceeds the remaining balance (${remaining})`);
        }
        loan.repayments.push(r);
        loan.repaid = (0, build_line_items_1.round2)(loan.repaid + r.amount);
        if (loan.repaid >= loan.amount)
            loan.status = loan_schema_1.LoanStatus.Closed;
        await loan.save();
    }
};
exports.LoansService = LoansService;
exports.LoansService = LoansService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(loan_schema_1.Loan.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        employees_service_1.EmployeesService,
        counter_service_1.CounterService])
], LoansService);
//# sourceMappingURL=loans.service.js.map