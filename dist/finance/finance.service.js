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
exports.FinanceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const finance_schemas_1 = require("./schemas/finance.schemas");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const date_range_1 = require("../common/date-range");
const build_line_items_1 = require("../common/build-line-items");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const payslip_schema_1 = require("../payroll/schemas/payslip.schema");
const DEFAULT_CATEGORIES = [
    ['Rent', finance_schemas_1.TxnType.Expense],
    ['Electricity', finance_schemas_1.TxnType.Expense],
    ['Gas', finance_schemas_1.TxnType.Expense],
    ['Water', finance_schemas_1.TxnType.Expense],
    ['Internet', finance_schemas_1.TxnType.Expense],
    ['Phone', finance_schemas_1.TxnType.Expense],
    ['Maintenance', finance_schemas_1.TxnType.Expense],
    ['Transport', finance_schemas_1.TxnType.Expense],
    ['Food & Tea', finance_schemas_1.TxnType.Expense],
    ['Marketing', finance_schemas_1.TxnType.Expense],
    ['Miscellaneous', finance_schemas_1.TxnType.Expense],
    ['Other Income', finance_schemas_1.TxnType.Income],
    ['Commission', finance_schemas_1.TxnType.Income],
    ['Scrap Sale', finance_schemas_1.TxnType.Income],
];
let FinanceService = class FinanceService {
    categoryModel;
    txnModel;
    saleModel;
    payslipModel;
    branches;
    counter;
    constructor(categoryModel, txnModel, saleModel, payslipModel, branches, counter) {
        this.categoryModel = categoryModel;
        this.txnModel = txnModel;
        this.saleModel = saleModel;
        this.payslipModel = payslipModel;
        this.branches = branches;
        this.counter = counter;
    }
    async onModuleInit() {
        if ((await this.categoryModel.estimatedDocumentCount()) > 0)
            return;
        await this.categoryModel.insertMany(DEFAULT_CATEGORIES.map(([name, type]) => ({ name, type })));
    }
    async createCategory(dto) {
        try {
            return await this.categoryModel.create(dto);
        }
        catch (err) {
            throw mapDuplicate(err, 'A category with this name already exists');
        }
    }
    findCategories(type) {
        const filter = {};
        if (type)
            filter.type = type;
        return this.categoryModel.find(filter).sort({ type: 1, name: 1 }).exec();
    }
    async updateCategory(id, dto) {
        try {
            const c = await this.categoryModel
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!c)
                throw new common_1.NotFoundException(`Category ${id} not found`);
            return c;
        }
        catch (err) {
            throw mapDuplicate(err, 'A category with this name already exists');
        }
    }
    async getCategory(id, type) {
        const c = await this.categoryModel.findById(id).exec();
        if (!c)
            throw new common_1.NotFoundException(`Category ${String(id)} not found`);
        if (c.type !== type) {
            throw new common_1.BadRequestException(`"${c.name}" is not an ${type} category`);
        }
        return c;
    }
    async ensureExpenseCategory(name) {
        return this.categoryModel
            .findOneAndUpdate({ name, type: finance_schemas_1.TxnType.Expense }, { $setOnInsert: { name, type: finance_schemas_1.TxnType.Expense, isActive: true } }, { upsert: true, new: true })
            .exec();
    }
    async create(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        await this.getCategory(dto.category, dto.type);
        const t = await this.record({
            ...dto,
            branch,
            date: dto.date ? new Date(dto.date) : new Date(),
            source: finance_schemas_1.TxnSource.Manual,
            createdBy: userId,
        });
        return this.findOne(t.id, {});
    }
    async record(data) {
        const txnNo = await this.counter.next(data.type === finance_schemas_1.TxnType.Expense ? 'EXP' : 'INC');
        return this.txnModel.create({ ...data, txnNo });
    }
    findAll(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch)
            filter.branch = query.branch;
        if (query.type)
            filter.type = query.type;
        if (query.category)
            filter.category = query.category;
        if (query.source)
            filter.source = query.source;
        return this.txnModel
            .find(filter)
            .populate('category', 'name type')
            .populate('branch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1, createdAt: -1 })
            .exec();
    }
    async getOwned(id, scope) {
        const t = await this.txnModel.findById(id).exec();
        if (!t || (scope.branch && String(t.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Transaction ${id} not found`);
        }
        return t;
    }
    async findOne(id, scope) {
        const t = await this.getOwned(id, scope);
        await t.populate([
            { path: 'category', select: 'name type' },
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
        return t;
    }
    async update(id, dto, scope) {
        const t = await this.getOwned(id, scope);
        this.assertNotFromBill(t);
        if (dto.category)
            await this.getCategory(dto.category, t.type);
        t.set(dto);
        await t.save();
        return this.findOne(id, scope);
    }
    async remove(id, scope) {
        const t = await this.getOwned(id, scope);
        this.assertNotFromBill(t);
        await t.deleteOne();
    }
    async deleteById(id) {
        await this.txnModel.findByIdAndDelete(id).exec();
    }
    assertNotFromBill(t) {
        if (t.source === finance_schemas_1.TxnSource.Bill) {
            throw new common_1.BadRequestException('This entry belongs to a bill; change or unpay the bill instead');
        }
        if (t.source === finance_schemas_1.TxnSource.Partner) {
            throw new common_1.BadRequestException('This expense was paid by a partner; change it from the partner entry');
        }
    }
    async updateLinked(id, changes) {
        await this.txnModel.findByIdAndUpdate(id, changes).exec();
    }
    async profitAndLoss(query) {
        const range = (0, date_range_1.dateRangeFilter)(query);
        const branchMatch = query.branch
            ? { branch: new mongoose_2.Types.ObjectId(query.branch) }
            : {};
        const [sales] = await this.saleModel
            .aggregate([
            { $match: { ...range, ...branchMatch, isVoid: { $ne: true } } },
            {
                $group: {
                    _id: null,
                    count: { $sum: 1 },
                    revenue: { $sum: '$total' },
                    tax: { $sum: { $ifNull: ['$taxIncluded', 0] } },
                    fbrFee: { $sum: { $ifNull: ['$fbrServiceFee', 0] } },
                    cogs: {
                        $sum: {
                            $sum: {
                                $map: {
                                    input: '$items',
                                    as: 'i',
                                    in: {
                                        $multiply: [
                                            { $ifNull: ['$$i.costPrice', 0] },
                                            '$$i.quantity',
                                        ],
                                    },
                                },
                            },
                        },
                    },
                },
            },
        ])
            .exec();
        const byCategory = await this.txnModel
            .aggregate([
            { $match: { ...range, ...branchMatch } },
            {
                $group: {
                    _id: { type: '$type', category: '$category' },
                    total: { $sum: '$amount' },
                },
            },
            {
                $lookup: {
                    from: this.categoryModel.collection.name,
                    localField: '_id.category',
                    foreignField: '_id',
                    as: 'c',
                },
            },
            {
                $project: {
                    _id: 0,
                    type: '$_id.type',
                    category: { $ifNull: [{ $first: '$c.name' }, 'Unknown'] },
                    total: 1,
                },
            },
            { $sort: { total: -1 } },
        ])
            .exec();
        const paidAt = {};
        const r = range.date;
        if (r)
            paidAt.paidAt = r;
        const [salaries] = await this.payslipModel
            .aggregate([
            { $match: { status: payslip_schema_1.PayslipStatus.Paid, ...paidAt, ...branchMatch } },
            {
                $group: {
                    _id: null,
                    total: { $sum: { $add: ['$netSalary', '$loanDeductionTotal'] } },
                },
            },
        ])
            .exec();
        const revenue = (0, build_line_items_1.round2)((sales?.revenue ?? 0) - (sales?.tax ?? 0) - (sales?.fbrFee ?? 0));
        const cogs = (0, build_line_items_1.round2)(sales?.cogs ?? 0);
        const income = byCategory.filter((c) => c.type === finance_schemas_1.TxnType.Income);
        const expenses = byCategory.filter((c) => c.type === finance_schemas_1.TxnType.Expense);
        const otherIncome = (0, build_line_items_1.round2)(income.reduce((s, c) => s + c.total, 0));
        const totalExpenses = (0, build_line_items_1.round2)(expenses.reduce((s, c) => s + c.total, 0));
        const salaryTotal = (0, build_line_items_1.round2)(salaries?.total ?? 0);
        const grossProfit = (0, build_line_items_1.round2)(revenue - cogs);
        return {
            from: query.from ?? null,
            to: query.to ?? null,
            sales: {
                count: sales?.count ?? 0,
                billed: (0, build_line_items_1.round2)(sales?.revenue ?? 0),
                salesTax: (0, build_line_items_1.round2)(sales?.tax ?? 0),
                fbrServiceFee: (0, build_line_items_1.round2)(sales?.fbrFee ?? 0),
                revenue,
                costOfGoodsSold: cogs,
            },
            grossProfit,
            otherIncome: { total: otherIncome, byCategory: income },
            expenses: { total: totalExpenses, byCategory: expenses },
            salaries: salaryTotal,
            netProfit: (0, build_line_items_1.round2)(grossProfit + otherIncome - totalExpenses - salaryTotal),
        };
    }
};
exports.FinanceService = FinanceService;
exports.FinanceService = FinanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(finance_schemas_1.FinanceCategory.name)),
    __param(1, (0, mongoose_1.InjectModel)(finance_schemas_1.Transaction.name)),
    __param(2, (0, mongoose_1.InjectModel)(sale_schema_1.Sale.name)),
    __param(3, (0, mongoose_1.InjectModel)(payslip_schema_1.Payslip.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        branches_service_1.BranchesService,
        counter_service_1.CounterService])
], FinanceService);
function mapDuplicate(err, message) {
    if (err?.code === 11000) {
        return new common_1.ConflictException(message);
    }
    return err;
}
//# sourceMappingURL=finance.service.js.map