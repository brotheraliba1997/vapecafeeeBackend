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
exports.StockService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const stock_transfer_schema_1 = require("./schemas/stock-transfer.schema");
const stock_count_schema_1 = require("./schemas/stock-count.schema");
const inventory_service_1 = require("../inventory/inventory.service");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const date_range_1 = require("../common/date-range");
const build_line_items_1 = require("../common/build-line-items");
let StockService = class StockService {
    transferModel;
    countModel;
    inventory;
    branches;
    counter;
    constructor(transferModel, countModel, inventory, branches, counter) {
        this.transferModel = transferModel;
        this.countModel = countModel;
        this.inventory = inventory;
        this.branches = branches;
        this.counter = counter;
    }
    async createTransfer(dto, fromBranch, userId) {
        if (fromBranch === dto.toBranch) {
            throw new common_1.BadRequestException('From and to branch must be different');
        }
        await this.branches.findActiveOrFail(fromBranch);
        await this.branches.findActiveOrFail(dto.toBranch);
        const ids = dto.items.map((i) => i.product);
        if (new Set(ids).size !== ids.length) {
            throw new common_1.BadRequestException('Each product may appear only once');
        }
        const products = await this.inventory.findManyOrFail(ids);
        const items = dto.items.map((i) => {
            const p = products.get(i.product);
            return {
                product: p._id,
                productName: p.name,
                sku: p.sku,
                quantity: i.quantity,
            };
        });
        await this.inventory.decreaseStock(fromBranch, items);
        try {
            await this.inventory.increaseStock(dto.toBranch, items);
            return await this.transferModel.create({
                ...dto,
                transferNo: await this.counter.next('TRF'),
                fromBranch,
                items,
                createdBy: userId,
            });
        }
        catch (err) {
            await this.inventory.increaseStock(fromBranch, items);
            throw err;
        }
    }
    findTransfers(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch) {
            const b = new mongoose_2.Types.ObjectId(query.branch);
            filter.$or = [{ fromBranch: b }, { toBranch: b }];
        }
        return this.transferModel
            .find(filter)
            .populate('fromBranch', 'name code')
            .populate('toBranch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1 })
            .exec();
    }
    async findTransfer(id, scope) {
        const t = await this.transferModel.findById(id).exec();
        const visible = t &&
            (!scope.branch ||
                String(t.fromBranch) === scope.branch ||
                String(t.toBranch) === scope.branch);
        if (!visible)
            throw new common_1.NotFoundException(`Transfer ${id} not found`);
        await t.populate([
            { path: 'fromBranch', select: 'name code' },
            { path: 'toBranch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
        return t;
    }
    async cancelTransfer(id, scope) {
        const t = await this.transferModel.findById(id).exec();
        if (!t || (scope.branch && String(t.fromBranch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Transfer ${id} not found`);
        }
        await this.inventory.decreaseStock(t.toBranch, t.items);
        await this.inventory.increaseStock(t.fromBranch, t.items);
        await t.deleteOne();
    }
    async createCount(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        const ids = dto.items.map((i) => i.product);
        if (new Set(ids).size !== ids.length) {
            throw new common_1.BadRequestException('Each product may appear only once');
        }
        const products = await this.inventory.findManyOrFail(ids);
        const countNo = await this.counter.next('CNT');
        const items = [];
        for (const i of dto.items) {
            const p = products.get(i.product);
            const systemQty = await this.inventory.setQuantity(branch, p._id, i.countedQty);
            const difference = i.countedQty - systemQty;
            items.push({
                product: p._id,
                productName: p.name,
                sku: p.sku,
                systemQty,
                countedQty: i.countedQty,
                difference,
                costPrice: p.costPrice,
                valueDifference: (0, build_line_items_1.round2)(difference * p.costPrice),
            });
        }
        const shortages = items.filter((i) => i.difference < 0);
        return this.countModel.create({
            ...dto,
            countNo,
            branch,
            items,
            shortageUnits: shortages.reduce((s, i) => s - i.difference, 0),
            shortageValue: (0, build_line_items_1.round2)(shortages.reduce((s, i) => s - i.valueDifference, 0)),
            excessUnits: items
                .filter((i) => i.difference > 0)
                .reduce((s, i) => s + i.difference, 0),
            createdBy: userId,
        });
    }
    findCounts(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch)
            filter.branch = new mongoose_2.Types.ObjectId(query.branch);
        return this.countModel
            .find(filter)
            .populate('branch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1 })
            .exec();
    }
    async findCount(id, scope) {
        const c = await this.countModel.findById(id).exec();
        if (!c || (scope.branch && String(c.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Stock count ${id} not found`);
        }
        await c.populate([
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
        return c;
    }
    shortageSummary(query) {
        const match = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch)
            match.branch = new mongoose_2.Types.ObjectId(query.branch);
        return this.countModel
            .aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$branch',
                    counts: { $sum: 1 },
                    shortageUnits: { $sum: '$shortageUnits' },
                    shortageValue: { $sum: '$shortageValue' },
                    excessUnits: { $sum: '$excessUnits' },
                },
            },
            {
                $lookup: {
                    from: 'branches',
                    localField: '_id',
                    foreignField: '_id',
                    pipeline: [{ $project: { name: 1, code: 1 } }],
                    as: 'branch',
                },
            },
            { $unwind: '$branch' },
            { $project: { _id: 0 } },
            { $sort: { shortageValue: -1 } },
        ])
            .exec();
    }
};
exports.StockService = StockService;
exports.StockService = StockService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(stock_transfer_schema_1.StockTransfer.name)),
    __param(1, (0, mongoose_1.InjectModel)(stock_count_schema_1.StockCount.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        inventory_service_1.InventoryService,
        branches_service_1.BranchesService,
        counter_service_1.CounterService])
], StockService);
//# sourceMappingURL=stock.service.js.map