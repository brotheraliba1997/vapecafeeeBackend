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
exports.PurchaseService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const purchase_schema_1 = require("./schemas/purchase.schema");
const inventory_service_1 = require("../inventory/inventory.service");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const build_line_items_1 = require("../common/build-line-items");
const date_range_1 = require("../common/date-range");
const escape_regex_1 = require("../common/escape-regex");
let PurchaseService = class PurchaseService {
    purchaseModel;
    inventory;
    branches;
    counter;
    constructor(purchaseModel, inventory, branches, counter) {
        this.purchaseModel = purchaseModel;
        this.inventory = inventory;
        this.branches = branches;
        this.counter = counter;
    }
    async create(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        const { lines, subtotal } = await (0, build_line_items_1.buildLineItems)(this.inventory, dto.items, 'costPrice');
        const discount = dto.discount ?? 0;
        if (discount > subtotal) {
            throw new common_1.BadRequestException('Discount cannot exceed the subtotal');
        }
        const purchaseNo = await this.counter.next('PUR');
        await this.inventory.increaseStock(branch, lines);
        try {
            const purchase = await this.purchaseModel.create({
                ...dto,
                branch,
                createdBy: userId,
                purchaseNo,
                items: lines,
                subtotal,
                discount,
                total: (0, build_line_items_1.round2)(subtotal - discount),
            });
            return this.findOne(purchase.id, {});
        }
        catch (err) {
            await this.inventory.decreaseStock(branch, lines);
            throw err;
        }
    }
    findAll(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch)
            filter.branch = query.branch;
        if (query.supplier) {
            filter.supplierName = new RegExp((0, escape_regex_1.escapeRegex)(query.supplier), 'i');
        }
        return this.purchaseModel
            .find(filter)
            .populate('branch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1 })
            .exec();
    }
    async getOwned(id, scope) {
        const purchase = await this.purchaseModel.findById(id).exec();
        if (!purchase ||
            (scope.branch && String(purchase.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Purchase ${id} not found`);
        }
        return purchase;
    }
    async findOne(id, scope) {
        const purchase = await this.getOwned(id, scope);
        await purchase.populate([
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
        return purchase;
    }
    async update(id, dto, scope) {
        const purchase = await this.getOwned(id, scope);
        purchase.set(dto);
        await purchase.save();
        return this.findOne(id, scope);
    }
    async remove(id, scope) {
        const purchase = await this.getOwned(id, scope);
        await this.inventory.decreaseStock(purchase.branch, purchase.items);
        await purchase.deleteOne();
    }
};
exports.PurchaseService = PurchaseService;
exports.PurchaseService = PurchaseService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(purchase_schema_1.Purchase.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        inventory_service_1.InventoryService,
        branches_service_1.BranchesService,
        counter_service_1.CounterService])
], PurchaseService);
//# sourceMappingURL=purchase.service.js.map