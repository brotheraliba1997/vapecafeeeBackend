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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("./schemas/product.schema");
const stock_schema_1 = require("./schemas/stock.schema");
const serial_schema_1 = require("./schemas/serial.schema");
const serials_service_1 = require("./serials.service");
const escape_regex_1 = require("../common/escape-regex");
const categories_service_1 = require("../categories/categories.service");
const branches_service_1 = require("../branches/branches.service");
const oid = (id) => new mongoose_2.Types.ObjectId(String(id));
let InventoryService = class InventoryService {
    productModel;
    stockModel;
    serialModel;
    categories;
    branches;
    constructor(productModel, stockModel, serialModel, categories, branches) {
        this.productModel = productModel;
        this.stockModel = stockModel;
        this.serialModel = serialModel;
        this.categories = categories;
        this.branches = branches;
    }
    async create(dto, branch) {
        const { openingStock, ...rest } = dto;
        const fields = { ...rest, branch: undefined };
        if (fields.category)
            await this.categories.findOne(fields.category);
        if (openingStock) {
            if (!branch) {
                throw new common_1.BadRequestException('"branch" is required for openingStock');
            }
            await this.branches.findActiveOrFail(branch);
        }
        let product;
        try {
            product = await this.productModel.create(fields);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
        if (openingStock && branch) {
            await this.increaseStock(branch, [
                { product: product._id, quantity: openingStock },
            ]);
        }
        return this.findOne(product.id, branch);
    }
    async importProducts(rows, branch) {
        if (branch)
            await this.branches.findActiveOrFail(branch);
        const skus = rows.map((r) => r.sku.toUpperCase());
        const existing = await this.productModel
            .find({ sku: { $in: skus } })
            .exec();
        const bySku = new Map(existing.map((p) => [p.sku, p]));
        let created = 0;
        let updated = 0;
        let stockAdded = 0;
        for (const row of rows) {
            const { openingStock, ...fields } = row;
            if (!fields.barcode)
                delete fields.barcode;
            const current = bySku.get(row.sku.toUpperCase());
            if (current) {
                current.set(fields);
                await current.save();
                updated++;
                continue;
            }
            const product = await this.productModel.create(fields);
            created++;
            if (openingStock && branch) {
                await this.increaseStock(branch, [
                    { product: product._id, quantity: openingStock },
                ]);
                stockAdded += openingStock;
            }
        }
        return { created, updated, stockAdded };
    }
    async findByBarcodes(codes) {
        const products = await this.productModel
            .find({ barcode: { $in: codes } })
            .select('barcode sku')
            .exec();
        return new Map(products.map((p) => [p.barcode, p.sku]));
    }
    async findBySkus(skus) {
        const products = await this.productModel
            .find({ sku: { $in: skus.map((s) => s.toUpperCase()) } })
            .exec();
        return new Map(products.map((p) => [p.sku, p]));
    }
    findAll(query) {
        const match = {};
        if (query.search) {
            const rx = new RegExp((0, escape_regex_1.escapeRegex)(query.search), 'i');
            match.$or = [{ name: rx }, { sku: rx }, { brand: rx }, { barcode: rx }];
        }
        if (query.category) {
            if (!(0, mongoose_2.isValidObjectId)(query.category)) {
                throw new common_1.BadRequestException('"category" must be a category id');
            }
            match.category = oid(query.category);
        }
        const pipeline = this.withStock(match, query.branch);
        if (query.lowStock === 'true') {
            pipeline.push({
                $match: { $expr: { $lte: ['$quantity', '$reorderLevel'] } },
            });
        }
        pipeline.push({ $sort: { name: 1 } });
        return this.productModel.aggregate(pipeline).exec();
    }
    async findOne(id, branch) {
        const [product] = await this.productModel
            .aggregate(this.withStock({ _id: oid(id) }, branch))
            .exec();
        if (!product)
            throw new common_1.NotFoundException(`Product ${id} not found`);
        return product;
    }
    async findByBarcode(code, branch) {
        const value = code.trim();
        const [product] = await this.productModel
            .aggregate(this.withStock({ $or: [{ barcode: value }, { sku: value.toUpperCase() }] }, branch))
            .exec();
        if (product)
            return product;
        const unit = await this.serialModel
            .findOne({ serial: (0, serials_service_1.normaliseSerial)(value) })
            .exec();
        if (!unit) {
            throw new common_1.NotFoundException(`No product or serial "${value}"`);
        }
        if (unit.status === serial_schema_1.SerialStatus.Sold) {
            throw new common_1.BadRequestException(`Serial "${unit.serial}" is already sold (${unit.saleNo})`);
        }
        return {
            ...(await this.findOne(String(unit.product), branch)),
            scannedSerial: unit.serial,
        };
    }
    async lowStock(branch) {
        const branches = branch
            ? [await this.branches.findOne(branch)]
            : await this.branches.findActive();
        const report = [];
        for (const b of branches) {
            const items = await this.findAll({ branch: b.id, lowStock: 'true' });
            const active = items.filter((p) => p.isActive !== false);
            if (active.length)
                report.push({ branch: { _id: b._id, name: b.name }, items: active });
        }
        return report;
    }
    async findManyOrFail(ids) {
        const unique = [...new Set(ids)];
        const products = await this.productModel
            .find({ _id: { $in: unique } })
            .exec();
        const map = new Map(products.map((p) => [p.id, p]));
        const missing = unique.filter((id) => !map.has(id));
        if (missing.length) {
            throw new common_1.NotFoundException(`Product(s) not found: ${missing.join(', ')}`);
        }
        return map;
    }
    async update(id, dto) {
        if (dto.category)
            await this.categories.findOne(dto.category);
        try {
            const product = await this.productModel
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!product)
                throw new common_1.NotFoundException(`Product ${id} not found`);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
        return this.findOne(id);
    }
    async remove(id) {
        const inStock = await this.stockModel
            .exists({ product: id, quantity: { $gt: 0 } })
            .exec();
        if (inStock) {
            throw new common_1.BadRequestException('This product still has stock in a branch; adjust it to 0 or deactivate the product instead');
        }
        const res = await this.productModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`Product ${id} not found`);
        await this.stockModel.deleteMany({ product: id }).exec();
    }
    async adjust(id, branch, change) {
        await this.findManyOrFail([id]);
        await this.branches.findActiveOrFail(branch);
        if (change > 0) {
            await this.increaseStock(branch, [{ product: id, quantity: change }]);
        }
        else {
            await this.decreaseStock(branch, [{ product: id, quantity: -change }]);
        }
        return this.findOne(id, branch);
    }
    async getQuantities(branch, products) {
        const rows = await this.stockModel
            .find({ branch: oid(branch), product: { $in: products.map(oid) } })
            .exec();
        const map = new Map(products.map((p) => [String(p), 0]));
        for (const r of rows)
            map.set(String(r.product), r.quantity);
        return map;
    }
    async setQuantity(branch, product, quantity) {
        const before = await this.stockModel
            .findOneAndUpdate({ branch: oid(branch), product: oid(product) }, { $set: { quantity } }, { upsert: true, new: false })
            .exec();
        return before?.quantity ?? 0;
    }
    async increaseStock(branch, changes) {
        for (const c of changes) {
            await this.stockModel
                .updateOne({ branch: oid(branch), product: oid(c.product) }, { $inc: { quantity: c.quantity } }, { upsert: true })
                .exec();
        }
    }
    async decreaseStock(branch, changes) {
        const applied = [];
        for (const c of changes) {
            const res = await this.stockModel
                .updateOne({
                branch: oid(branch),
                product: oid(c.product),
                quantity: { $gte: c.quantity },
            }, { $inc: { quantity: -c.quantity } })
                .exec();
            if (res.matchedCount === 0) {
                await this.increaseStock(branch, applied);
                const [product, qty] = await Promise.all([
                    this.productModel.findById(c.product).exec(),
                    this.getQuantities(branch, [c.product]),
                ]);
                if (!product) {
                    throw new common_1.NotFoundException(`Product ${String(c.product)} not found`);
                }
                throw new common_1.BadRequestException(`Not enough stock for "${product.name}" in this branch: available ${qty.get(String(c.product))}, required ${c.quantity}`);
            }
            applied.push(c);
        }
    }
    withStock(match, branch) {
        const stockMatch = {
            $expr: { $eq: ['$product', '$$pid'] },
        };
        if (branch)
            stockMatch.branch = oid(branch);
        return [
            { $match: match },
            {
                $lookup: {
                    from: this.stockModel.collection.name,
                    let: { pid: '$_id' },
                    pipeline: [
                        { $match: stockMatch },
                        {
                            $lookup: {
                                from: 'branches',
                                localField: 'branch',
                                foreignField: '_id',
                                pipeline: [{ $project: { name: 1 } }],
                                as: 'branch',
                            },
                        },
                        { $unwind: '$branch' },
                        { $project: { _id: 0, branch: 1, quantity: 1 } },
                    ],
                    as: 'stock',
                },
            },
            { $addFields: { quantity: { $sum: '$stock.quantity' } } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    pipeline: [{ $project: { name: 1 } }],
                    as: 'category',
                },
            },
            { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
        ];
    }
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(stock_schema_1.Stock.name)),
    __param(2, (0, mongoose_1.InjectModel)(serial_schema_1.SerialUnit.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        categories_service_1.CategoriesService,
        branches_service_1.BranchesService])
], InventoryService);
function mapDuplicate(err) {
    const e = err;
    if (e?.code === 11000) {
        return new common_1.ConflictException(e.keyPattern?.barcode
            ? 'Another product already has this barcode'
            : 'A product with this SKU already exists');
    }
    return err;
}
//# sourceMappingURL=inventory.service.js.map