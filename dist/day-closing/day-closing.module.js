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
exports.DayClosingModule = exports.DayClosing = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const class_validator_1 = require("class-validator");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const customer_schemas_1 = require("../customers/customer.schemas");
const finance_schemas_1 = require("../finance/schemas/finance.schemas");
const payment_method_schema_1 = require("../payment-methods/payment-method.schema");
const branches_module_1 = require("../branches/branches.module");
const branches_service_1 = require("../branches/branches.service");
const decorators_1 = require("../auth/decorators");
const branch_scope_1 = require("../common/branch-scope");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const build_line_items_1 = require("../common/build-line-items");
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;
function pktDay(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        throw new common_1.BadRequestException('"date" must be YYYY-MM-DD');
    }
    const midnightUtc = new Date(`${date}T00:00:00.000Z`).getTime();
    return {
        start: new Date(midnightUtc - PKT_OFFSET_MS),
        end: new Date(midnightUtc - PKT_OFFSET_MS + 24 * 60 * 60 * 1000 - 1),
    };
}
let MethodTotal = class MethodTotal {
    method;
    kind;
    count;
    amount;
};
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], MethodTotal.prototype, "method", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], MethodTotal.prototype, "kind", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], MethodTotal.prototype, "count", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], MethodTotal.prototype, "amount", void 0);
MethodTotal = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], MethodTotal);
let DayClosing = class DayClosing {
    branch;
    date;
    salesByMethod;
    receiptsByMethod;
    salesCount;
    salesTotal;
    creditSales;
    voidedCount;
    openingCash;
    cashSales;
    cashReceipts;
    cashExpenses;
    cashIncome;
    expectedCash;
    countedCash;
    difference;
    cashRemoved;
    closingFloat;
    note;
    closedBy;
};
exports.DayClosing = DayClosing;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Branch', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DayClosing.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DayClosing.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_1.SchemaFactory.createForClass(MethodTotal)], default: [] }),
    __metadata("design:type", Array)
], DayClosing.prototype, "salesByMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_1.SchemaFactory.createForClass(MethodTotal)], default: [] }),
    __metadata("design:type", Array)
], DayClosing.prototype, "receiptsByMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "salesCount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "salesTotal", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "creditSales", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "voidedCount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "openingCash", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "cashSales", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "cashReceipts", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "cashExpenses", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "cashIncome", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "expectedCash", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "countedCash", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "difference", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], DayClosing.prototype, "cashRemoved", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DayClosing.prototype, "closingFloat", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], DayClosing.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DayClosing.prototype, "closedBy", void 0);
exports.DayClosing = DayClosing = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], DayClosing);
const DayClosingSchema = mongoose_1.SchemaFactory.createForClass(DayClosing);
DayClosingSchema.index({ branch: 1, date: 1 }, { unique: true });
class CloseDayDto {
    branch;
    date;
    countedCash;
    cashRemoved;
    openingCash;
    note;
}
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CloseDayDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CloseDayDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CloseDayDto.prototype, "countedCash", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CloseDayDto.prototype, "cashRemoved", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CloseDayDto.prototype, "openingCash", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CloseDayDto.prototype, "note", void 0);
let DayClosingService = class DayClosingService {
    closingModel;
    saleModel;
    paymentModel;
    txnModel;
    branches;
    constructor(closingModel, saleModel, paymentModel, txnModel, branches) {
        this.closingModel = closingModel;
        this.saleModel = saleModel;
        this.paymentModel = paymentModel;
        this.txnModel = txnModel;
        this.branches = branches;
    }
    async report(branch, date, openingOverride) {
        await this.branches.findOne(branch);
        const { start, end } = pktDay(date);
        const b = new mongoose_2.Types.ObjectId(branch);
        const inDay = { $gte: start, $lte: end };
        const [sales, voided, receipts, cashTxns, previous] = await Promise.all([
            this.saleModel
                .aggregate([
                { $match: { branch: b, date: inDay, isVoid: { $ne: true } } },
                {
                    $group: {
                        _id: {
                            m: { $ifNull: ['$paymentMethodName', 'Cash'] },
                            k: { $ifNull: ['$paymentKind', 'cash'] },
                        },
                        count: { $sum: 1 },
                        amount: { $sum: '$total' },
                    },
                },
            ])
                .exec(),
            this.saleModel
                .countDocuments({ branch: b, date: inDay, isVoid: true })
                .exec(),
            this.paymentModel
                .aggregate([
                { $match: { branch: b, date: inDay } },
                {
                    $group: {
                        _id: { m: '$paymentMethodName', k: '$paymentKind' },
                        count: { $sum: 1 },
                        amount: { $sum: '$amount' },
                    },
                },
            ])
                .exec(),
            this.txnModel
                .aggregate([
                {
                    $match: {
                        branch: b,
                        paymentMethod: finance_schemas_1.PaymentMethod.Cash,
                        date: {
                            $gte: new Date(`${date}T00:00:00.000Z`),
                            $lte: new Date(`${date}T23:59:59.999Z`),
                        },
                    },
                },
                { $group: { _id: '$type', total: { $sum: '$amount' } } },
            ])
                .exec(),
            this.closingModel
                .findOne({ branch: b, date: { $lt: date } })
                .sort({ date: -1 })
                .exec(),
        ]);
        const toRows = (rows) => rows
            .map((r) => ({
            method: r._id.m,
            kind: r._id.k,
            count: r.count,
            amount: (0, build_line_items_1.round2)(r.amount),
        }))
            .sort((a, b2) => b2.amount - a.amount);
        const salesByMethod = toRows(sales);
        const receiptsByMethod = toRows(receipts);
        const sumKind = (rows, kind) => (0, build_line_items_1.round2)(rows.filter((r) => r.kind === kind).reduce((s, r) => s + r.amount, 0));
        const openingCash = (0, build_line_items_1.round2)(openingOverride ?? previous?.closingFloat ?? 0);
        const cashSales = sumKind(salesByMethod, payment_method_schema_1.PaymentKind.Cash);
        const cashReceipts = sumKind(receiptsByMethod, payment_method_schema_1.PaymentKind.Cash);
        const cashExpenses = (0, build_line_items_1.round2)(cashTxns.find((t) => t._id === finance_schemas_1.TxnType.Expense)?.total ?? 0);
        const cashIncome = (0, build_line_items_1.round2)(cashTxns.find((t) => t._id === finance_schemas_1.TxnType.Income)?.total ?? 0);
        return {
            branch,
            date,
            salesCount: salesByMethod.reduce((s, r) => s + r.count, 0),
            salesTotal: (0, build_line_items_1.round2)(salesByMethod.reduce((s, r) => s + r.amount, 0)),
            creditSales: sumKind(salesByMethod, payment_method_schema_1.PaymentKind.Credit),
            voidedCount: voided,
            salesByMethod,
            receiptsByMethod,
            openingCash,
            cashSales,
            cashReceipts,
            cashIncome,
            cashExpenses,
            expectedCash: (0, build_line_items_1.round2)(openingCash + cashSales + cashReceipts + cashIncome - cashExpenses),
            alreadyClosed: !!(await this.closingModel
                .exists({ branch: b, date })
                .exec()),
        };
    }
    async close(dto, branch, userId) {
        const date = dto.date?.slice(0, 10) ?? todayPkt();
        const r = await this.report(branch, date, dto.openingCash);
        if (r.alreadyClosed) {
            throw new common_1.ConflictException(`${date} is already closed for this branch; reopen it first`);
        }
        const removed = dto.cashRemoved ?? 0;
        if (removed > dto.countedCash) {
            throw new common_1.BadRequestException('Cash removed cannot exceed the counted cash');
        }
        const { alreadyClosed: _a, branch: _b, ...figures } = r;
        void _a;
        void _b;
        return this.closingModel.create({
            ...figures,
            branch,
            countedCash: dto.countedCash,
            difference: (0, build_line_items_1.round2)(dto.countedCash - r.expectedCash),
            cashRemoved: removed,
            closingFloat: (0, build_line_items_1.round2)(dto.countedCash - removed),
            note: dto.note,
            closedBy: userId,
        });
    }
    list(branch, from, to) {
        const filter = {};
        if (branch)
            filter.branch = branch;
        if (from || to) {
            filter.date = {
                ...(from ? { $gte: from } : {}),
                ...(to ? { $lte: to } : {}),
            };
        }
        return this.closingModel
            .find(filter)
            .populate('branch', 'name code')
            .populate('closedBy', 'name')
            .sort({ date: -1 })
            .exec();
    }
    async reopen(id, branch) {
        const c = await this.closingModel.findById(id).exec();
        if (!c || (branch && String(c.branch) !== branch)) {
            throw new common_1.NotFoundException(`Closing ${id} not found`);
        }
        await c.deleteOne();
    }
};
DayClosingService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(DayClosing.name)),
    __param(1, (0, mongoose_1.InjectModel)(sale_schema_1.Sale.name)),
    __param(2, (0, mongoose_1.InjectModel)(customer_schemas_1.CustomerPayment.name)),
    __param(3, (0, mongoose_1.InjectModel)(finance_schemas_1.Transaction.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        branches_service_1.BranchesService])
], DayClosingService);
function todayPkt() {
    return new Date(Date.now() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}
let DayClosingController = class DayClosingController {
    closing;
    constructor(closing) {
        this.closing = closing;
    }
    report(user, branch, date) {
        return this.closing.report((0, branch_scope_1.requireBranch)(user, branch), date ?? todayPkt());
    }
    close(dto, user) {
        return this.closing.close(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    list(user, branch, from, to) {
        return this.closing.list((0, branch_scope_1.resolveBranch)(user, branch), from, to);
    }
    reopen(id, user) {
        return this.closing.reopen(id, (0, branch_scope_1.resolveBranch)(user));
    }
};
__decorate([
    (0, common_1.Get)('report'),
    (0, decorators_1.RequirePermissions)('closing.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('date')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], DayClosingController.prototype, "report", null);
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('closing.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CloseDayDto, Object]),
    __metadata("design:returntype", void 0)
], DayClosingController.prototype, "close", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('closing.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], DayClosingController.prototype, "list", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('closing.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], DayClosingController.prototype, "reopen", null);
DayClosingController = __decorate([
    (0, common_1.Controller)('day-closing'),
    __metadata("design:paramtypes", [DayClosingService])
], DayClosingController);
let DayClosingModule = class DayClosingModule {
};
exports.DayClosingModule = DayClosingModule;
exports.DayClosingModule = DayClosingModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: DayClosing.name, schema: DayClosingSchema },
                { name: sale_schema_1.Sale.name, schema: sale_schema_1.SaleSchema },
                { name: customer_schemas_1.CustomerPayment.name, schema: customer_schemas_1.CustomerPaymentSchema },
                { name: finance_schemas_1.Transaction.name, schema: finance_schemas_1.TransactionSchema },
            ]),
            branches_module_1.BranchesModule,
        ],
        controllers: [DayClosingController],
        providers: [DayClosingService],
    })
], DayClosingModule);
//# sourceMappingURL=day-closing.module.js.map