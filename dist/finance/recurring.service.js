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
var RecurringService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecurringService = void 0;
exports.nextDate = nextDate;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const finance_schemas_1 = require("./schemas/finance.schemas");
const finance_service_1 = require("./finance.service");
const branches_service_1 = require("../branches/branches.service");
const dates_1 = require("../common/dates");
const HOUR_MS = 60 * 60 * 1000;
const MAX_CATCH_UP = 400;
let RecurringService = RecurringService_1 = class RecurringService {
    recurringModel;
    finance;
    branches;
    logger = new common_1.Logger(RecurringService_1.name);
    timer;
    running = false;
    constructor(recurringModel, finance, branches) {
        this.recurringModel = recurringModel;
        this.finance = finance;
        this.branches = branches;
    }
    onApplicationBootstrap() {
        void this.runDueSafely();
        this.timer = setInterval(() => void this.runDueSafely(), HOUR_MS);
    }
    onModuleDestroy() {
        if (this.timer)
            clearInterval(this.timer);
    }
    async create(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        await this.finance.getCategory(dto.category, finance_schemas_1.TxnType.Expense);
        const startDate = (0, dates_1.parseDay)(dto.startDate, 'startDate');
        const endDate = dto.endDate ? (0, dates_1.parseDay)(dto.endDate, 'endDate') : undefined;
        if (endDate && endDate < startDate) {
            throw new common_1.BadRequestException('endDate must be after startDate');
        }
        const r = await this.recurringModel.create({
            ...dto,
            branch,
            startDate,
            endDate,
            nextRunDate: startDate,
            createdBy: userId,
        });
        await this.runDue();
        return this.findOne(r.id, {});
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.active === 'true')
            filter.isActive = true;
        if (query.active === 'false')
            filter.isActive = false;
        return this.recurringModel
            .find(filter)
            .populate('category', 'name')
            .populate('branch', 'name code')
            .sort({ nextRunDate: 1 })
            .exec();
    }
    async getOwned(id, scope) {
        const r = await this.recurringModel.findById(id).exec();
        if (!r || (scope.branch && String(r.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Recurring expense ${id} not found`);
        }
        return r;
    }
    async findOne(id, scope) {
        const r = await this.getOwned(id, scope);
        await r.populate([
            { path: 'category', select: 'name' },
            { path: 'branch', select: 'name code' },
        ]);
        return r;
    }
    async update(id, dto, scope) {
        const r = await this.getOwned(id, scope);
        if (dto.category) {
            await this.finance.getCategory(dto.category, finance_schemas_1.TxnType.Expense);
        }
        const { endDate, ...rest } = dto;
        r.set(rest);
        if (endDate !== undefined)
            r.endDate = (0, dates_1.parseDay)(endDate, 'endDate');
        await r.save();
        return this.findOne(id, scope);
    }
    async stop(id, scope) {
        const r = await this.getOwned(id, scope);
        r.isActive = false;
        await r.save();
        return this.findOne(id, scope);
    }
    async runDue(now = new Date()) {
        const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        const due = await this.recurringModel
            .find({ isActive: true, nextRunDate: { $lte: today } })
            .exec();
        let booked = 0;
        for (const r of due) {
            let next = r.nextRunDate;
            for (let i = 0; i < MAX_CATCH_UP && next <= today; i++) {
                if (r.endDate && next > r.endDate)
                    break;
                try {
                    await this.finance.record({
                        type: finance_schemas_1.TxnType.Expense,
                        category: r.category,
                        branch: r.branch,
                        amount: r.amount,
                        date: next,
                        paymentMethod: r.paymentMethod,
                        description: r.description ? `${r.name}: ${r.description}` : r.name,
                        source: finance_schemas_1.TxnSource.Recurring,
                        recurringExpense: r._id,
                        periodDate: next,
                        createdBy: r.createdBy,
                    });
                    booked++;
                }
                catch (err) {
                    if (err?.code !== 11000)
                        throw err;
                }
                next = nextDate(next, r.frequency, r.startDate);
            }
            r.nextRunDate = next;
            r.lastRunAt = new Date();
            if (r.endDate && next > r.endDate)
                r.isActive = false;
            await r.save();
        }
        return booked;
    }
    async runDueSafely() {
        if (this.running)
            return;
        this.running = true;
        try {
            const n = await this.runDue();
            if (n)
                this.logger.log(`Booked ${n} recurring expense entr${n === 1 ? 'y' : 'ies'}`);
        }
        catch (err) {
            this.logger.error('Recurring expense run failed', err);
        }
        finally {
            this.running = false;
        }
    }
};
exports.RecurringService = RecurringService;
exports.RecurringService = RecurringService = RecurringService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(finance_schemas_1.RecurringExpense.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        finance_service_1.FinanceService,
        branches_service_1.BranchesService])
], RecurringService);
function nextDate(from, freq, anchor) {
    const y = from.getUTCFullYear();
    const m = from.getUTCMonth();
    const d = from.getUTCDate();
    switch (freq) {
        case finance_schemas_1.Frequency.Daily:
            return new Date(Date.UTC(y, m, d + 1));
        case finance_schemas_1.Frequency.Weekly:
            return new Date(Date.UTC(y, m, d + 7));
        case finance_schemas_1.Frequency.Monthly:
            return clampDay(y, m + 1, anchor.getUTCDate());
        case finance_schemas_1.Frequency.Yearly:
            return clampDay(y + 1, anchor.getUTCMonth(), anchor.getUTCDate());
    }
}
function clampDay(year, month, day) {
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(Date.UTC(year, month, Math.min(day, lastDay)));
}
//# sourceMappingURL=recurring.service.js.map