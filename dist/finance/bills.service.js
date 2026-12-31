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
exports.BillsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const finance_schemas_1 = require("./schemas/finance.schemas");
const finance_service_1 = require("./finance.service");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const dates_1 = require("../common/dates");
const CATEGORY_FOR = {
    [finance_schemas_1.BillType.Electricity]: 'Electricity',
    [finance_schemas_1.BillType.Gas]: 'Gas',
    [finance_schemas_1.BillType.Water]: 'Water',
    [finance_schemas_1.BillType.Internet]: 'Internet',
    [finance_schemas_1.BillType.Phone]: 'Phone',
    [finance_schemas_1.BillType.Rent]: 'Rent',
    [finance_schemas_1.BillType.Other]: 'Miscellaneous',
};
let BillsService = class BillsService {
    billModel;
    finance;
    branches;
    counter;
    constructor(billModel, finance, branches, counter) {
        this.billModel = billModel;
        this.finance = finance;
        this.branches = branches;
        this.counter = counter;
    }
    async create(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        if (dto.isPrepaid && dto.dueDate) {
            throw new common_1.BadRequestException('A prepaid recharge has no due date');
        }
        const bill = await this.billModel.create({
            ...dto,
            branch,
            dueDate: dto.dueDate ? (0, dates_1.parseDay)(dto.dueDate, 'dueDate') : undefined,
            paidDate: undefined,
            paymentMethod: undefined,
            billNo: await this.counter.next('BIL'),
            createdBy: userId,
        });
        if (dto.isPrepaid) {
            await this.markPaid(bill, dto, userId);
        }
        return this.findOne(bill.id, {});
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.status)
            filter.status = query.status;
        if (query.type)
            filter.billType = query.type;
        if (query.month)
            filter.billingMonth = query.month;
        const today = startOfToday();
        if (query.overdue === 'true') {
            filter.status = finance_schemas_1.BillStatus.Unpaid;
            filter.dueDate = { $lt: today };
        }
        else if (query.dueWithin) {
            const days = Number(query.dueWithin);
            if (!Number.isInteger(days) || days < 0) {
                throw new common_1.BadRequestException('"dueWithin" must be a number of days');
            }
            filter.status = finance_schemas_1.BillStatus.Unpaid;
            filter.dueDate = {
                $gte: today,
                $lte: new Date(today.getTime() + days * 24 * 60 * 60 * 1000),
            };
        }
        return this.billModel
            .find(filter)
            .populate('branch', 'name code')
            .sort({ status: -1, dueDate: 1, createdAt: -1 })
            .exec();
    }
    async getOwned(id, scope) {
        const b = await this.billModel.findById(id).exec();
        if (!b || (scope.branch && String(b.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Bill ${id} not found`);
        }
        return b;
    }
    async findOne(id, scope) {
        const b = await this.getOwned(id, scope);
        await b.populate([
            { path: 'branch', select: 'name code' },
            { path: 'transaction', select: 'txnNo amount date' },
            { path: 'createdBy', select: 'name' },
        ]);
        return b;
    }
    async update(id, dto, scope) {
        const b = await this.getOwned(id, scope);
        if (b.status === finance_schemas_1.BillStatus.Paid) {
            throw new common_1.BadRequestException('A paid bill cannot be edited; unpay it first');
        }
        const { dueDate, ...rest } = dto;
        b.set(rest);
        if (dueDate !== undefined)
            b.dueDate = (0, dates_1.parseDay)(dueDate, 'dueDate');
        await b.save();
        return this.findOne(id, scope);
    }
    async pay(id, dto, scope, userId) {
        const b = await this.getOwned(id, scope);
        if (b.status === finance_schemas_1.BillStatus.Paid) {
            throw new common_1.BadRequestException('This bill is already paid');
        }
        await this.markPaid(b, dto, userId);
        return this.findOne(id, scope);
    }
    async unpay(id, scope) {
        const b = await this.getOwned(id, scope);
        if (b.status !== finance_schemas_1.BillStatus.Paid) {
            throw new common_1.BadRequestException('This bill is not paid');
        }
        if (b.transaction)
            await this.finance.deleteById(b.transaction);
        b.status = finance_schemas_1.BillStatus.Unpaid;
        b.transaction = undefined;
        b.paidDate = undefined;
        b.paymentMethod = undefined;
        await b.save();
        return this.findOne(id, scope);
    }
    async remove(id, scope) {
        const b = await this.getOwned(id, scope);
        if (b.status === finance_schemas_1.BillStatus.Paid) {
            throw new common_1.BadRequestException('Unpay the bill before deleting it');
        }
        await b.deleteOne();
    }
    async markPaid(b, dto, userId) {
        const paidDate = dto.paidDate
            ? (0, dates_1.parseDay)(dto.paidDate, 'paidDate')
            : new Date();
        const category = await this.finance.ensureExpenseCategory(CATEGORY_FOR[b.billType]);
        const label = [
            b.isPrepaid ? 'Prepaid recharge' : 'Bill',
            b.billNo,
            b.provider,
            b.billingMonth,
            b.units ? `${b.units} units` : undefined,
        ]
            .filter(Boolean)
            .join(' · ');
        const txn = await this.finance.record({
            type: finance_schemas_1.TxnType.Expense,
            category: category._id,
            branch: b.branch,
            amount: b.amount,
            date: paidDate,
            paymentMethod: dto.paymentMethod ?? finance_schemas_1.PaymentMethod.Cash,
            description: label,
            reference: b.accountNumber,
            source: finance_schemas_1.TxnSource.Bill,
            bill: b._id,
            createdBy: new mongoose_2.Types.ObjectId(userId),
        });
        b.status = finance_schemas_1.BillStatus.Paid;
        b.paidDate = paidDate;
        b.paymentMethod = dto.paymentMethod ?? finance_schemas_1.PaymentMethod.Cash;
        if (dto.token)
            b.token = dto.token;
        b.transaction = txn._id;
        await b.save();
    }
};
exports.BillsService = BillsService;
exports.BillsService = BillsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(finance_schemas_1.Bill.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        finance_service_1.FinanceService,
        branches_service_1.BranchesService,
        counter_service_1.CounterService])
], BillsService);
function startOfToday() {
    const n = new Date();
    return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()));
}
//# sourceMappingURL=bills.service.js.map