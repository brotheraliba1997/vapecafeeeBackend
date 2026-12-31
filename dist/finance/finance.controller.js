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
exports.FinanceController = void 0;
const common_1 = require("@nestjs/common");
const finance_service_1 = require("./finance.service");
const recurring_service_1 = require("./recurring.service");
const bills_service_1 = require("./bills.service");
const finance_dto_1 = require("./dto/finance.dto");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const branch_scope_1 = require("../common/branch-scope");
let FinanceController = class FinanceController {
    finance;
    recurring;
    bills;
    constructor(finance, recurring, bills) {
        this.finance = finance;
        this.recurring = recurring;
        this.bills = bills;
    }
    createCategory(dto) {
        return this.finance.createCategory(dto);
    }
    findCategories(type) {
        return this.finance.findCategories(type);
    }
    updateCategory(id, dto) {
        return this.finance.updateCategory(id, dto);
    }
    create(dto, user) {
        return this.finance.create(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    findAll(user, type, category, source, branch, from, to) {
        return this.finance.findAll({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            type,
            category,
            source,
            from,
            to,
        });
    }
    findOne(id, user) {
        return this.finance.findOne(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    update(id, dto, user) {
        return this.finance.update(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    remove(id, user) {
        return this.finance.remove(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    profitAndLoss(user, branch, from, to) {
        return this.finance.profitAndLoss({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    createRecurring(dto, user) {
        return this.recurring.create(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    findRecurring(user, branch, active) {
        return this.recurring.findAll({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            active,
        });
    }
    async runRecurring() {
        return { booked: await this.recurring.runDue() };
    }
    findRecurringOne(id, user) {
        return this.recurring.findOne(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    updateRecurring(id, dto, user) {
        return this.recurring.update(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    stopRecurring(id, user) {
        return this.recurring.stop(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    createBill(dto, user) {
        return this.bills.create(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    findBills(user, branch, status, type, month, overdue, dueWithin) {
        return this.bills.findAll({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            status,
            type,
            month,
            overdue,
            dueWithin,
        });
    }
    findBill(id, user) {
        return this.bills.findOne(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    updateBill(id, dto, user) {
        return this.bills.update(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    payBill(id, dto, user) {
        return this.bills.pay(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) }, user.id);
    }
    unpayBill(id, user) {
        return this.bills.unpay(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    removeBill(id, user) {
        return this.bills.remove(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Post)('categories'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [finance_dto_1.CreateFinanceCategoryDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createCategory", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, decorators_1.RequirePermissions)('finance.read'),
    __param(0, (0, common_1.Query)('type')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findCategories", null);
__decorate([
    (0, common_1.Patch)('categories/:id'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, finance_dto_1.UpdateFinanceCategoryDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Post)('transactions'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [finance_dto_1.CreateTransactionDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, decorators_1.RequirePermissions)('finance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('category')),
    __param(3, (0, common_1.Query)('source')),
    __param(4, (0, common_1.Query)('branch')),
    __param(5, (0, common_1.Query)('from')),
    __param(6, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('transactions/:id'),
    (0, decorators_1.RequirePermissions)('finance.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)('transactions/:id'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, finance_dto_1.UpdateTransactionDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)('transactions/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('profit-loss'),
    (0, decorators_1.RequirePermissions)('finance.report'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "profitAndLoss", null);
__decorate([
    (0, common_1.Post)('recurring'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [finance_dto_1.CreateRecurringDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createRecurring", null);
__decorate([
    (0, common_1.Get)('recurring'),
    (0, decorators_1.RequirePermissions)('finance.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('active')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findRecurring", null);
__decorate([
    (0, common_1.Post)('recurring/run'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], FinanceController.prototype, "runRecurring", null);
__decorate([
    (0, common_1.Get)('recurring/:id'),
    (0, decorators_1.RequirePermissions)('finance.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findRecurringOne", null);
__decorate([
    (0, common_1.Patch)('recurring/:id'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, finance_dto_1.UpdateRecurringDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "updateRecurring", null);
__decorate([
    (0, common_1.Delete)('recurring/:id'),
    (0, decorators_1.RequirePermissions)('finance.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "stopRecurring", null);
__decorate([
    (0, common_1.Post)('bills'),
    (0, decorators_1.RequirePermissions)('bill.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [finance_dto_1.CreateBillDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createBill", null);
__decorate([
    (0, common_1.Get)('bills'),
    (0, decorators_1.RequirePermissions)('bill.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('status')),
    __param(3, (0, common_1.Query)('type')),
    __param(4, (0, common_1.Query)('month')),
    __param(5, (0, common_1.Query)('overdue')),
    __param(6, (0, common_1.Query)('dueWithin')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findBills", null);
__decorate([
    (0, common_1.Get)('bills/:id'),
    (0, decorators_1.RequirePermissions)('bill.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "findBill", null);
__decorate([
    (0, common_1.Patch)('bills/:id'),
    (0, decorators_1.RequirePermissions)('bill.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, finance_dto_1.UpdateBillDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "updateBill", null);
__decorate([
    (0, common_1.Post)('bills/:id/pay'),
    (0, decorators_1.RequirePermissions)('bill.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, finance_dto_1.PayBillDto, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "payBill", null);
__decorate([
    (0, common_1.Post)('bills/:id/unpay'),
    (0, decorators_1.RequirePermissions)('bill.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "unpayBill", null);
__decorate([
    (0, common_1.Delete)('bills/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('bill.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "removeBill", null);
exports.FinanceController = FinanceController = __decorate([
    (0, common_1.Controller)('finance'),
    __metadata("design:paramtypes", [finance_service_1.FinanceService,
        recurring_service_1.RecurringService,
        bills_service_1.BillsService])
], FinanceController);
//# sourceMappingURL=finance.controller.js.map