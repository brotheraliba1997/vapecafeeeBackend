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
exports.SerialsService = exports.normaliseSerial = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const serial_schema_1 = require("./schemas/serial.schema");
const product_schema_1 = require("./schemas/product.schema");
const branches_service_1 = require("../branches/branches.service");
const escape_regex_1 = require("../common/escape-regex");
const normaliseSerial = (s) => s.trim().toUpperCase();
exports.normaliseSerial = normaliseSerial;
let SerialsService = class SerialsService {
    serialModel;
    productModel;
    branches;
    constructor(serialModel, productModel, branches) {
        this.serialModel = serialModel;
        this.productModel = productModel;
        this.branches = branches;
    }
    async findExisting(serials) {
        const rows = await this.serialModel
            .find({ serial: { $in: serials.map(exports.normaliseSerial) } })
            .select('serial')
            .exec();
        return new Set(rows.map((r) => r.serial));
    }
    async register(rows, branch, userId) {
        if (!rows.length)
            throw new common_1.BadRequestException('No serial numbers given');
        await this.branches.findActiveOrFail(branch);
        const seen = new Set();
        for (const r of rows) {
            const s = (0, exports.normaliseSerial)(r.serial);
            if (!s)
                throw new common_1.BadRequestException('A serial number is empty');
            if (seen.has(s)) {
                throw new common_1.BadRequestException(`Serial "${s}" is repeated`);
            }
            seen.add(s);
        }
        const productIds = [...new Set(rows.map((r) => String(r.product)))];
        const found = await this.productModel
            .countDocuments({ _id: { $in: productIds } })
            .exec();
        if (found !== productIds.length) {
            throw new common_1.NotFoundException('One or more products were not found');
        }
        const existing = await this.findExisting([...seen]);
        if (existing.size) {
            throw new common_1.ConflictException(`Already registered: ${[...existing].slice(0, 20).join(', ')}`);
        }
        try {
            await this.serialModel.insertMany(rows.map((r) => ({
                serial: (0, exports.normaliseSerial)(r.serial),
                product: r.product,
                branch,
                note: r.note,
                addedBy: userId,
            })), { ordered: true });
        }
        catch (err) {
            if (err?.code === 11000) {
                throw new common_1.ConflictException('A serial number was registered by someone else at the same time; try again');
            }
            throw err;
        }
        await this.productModel
            .updateMany({ _id: { $in: productIds } }, { trackSerial: true })
            .exec();
        return { added: rows.length, products: productIds.length };
    }
    list(query) {
        const filter = {};
        if (query.product) {
            if (!(0, mongoose_2.isValidObjectId)(query.product)) {
                throw new common_1.BadRequestException('"product" must be a product id');
            }
            filter.product = query.product;
        }
        if (query.branch)
            filter.branch = query.branch;
        if (query.status) {
            if (!Object.values(serial_schema_1.SerialStatus).includes(query.status)) {
                throw new common_1.BadRequestException('"status" must be in_stock or sold');
            }
            filter.status = query.status;
        }
        if (query.search) {
            filter.serial = new RegExp((0, escape_regex_1.escapeRegex)((0, exports.normaliseSerial)(query.search)));
        }
        return this.serialModel
            .find(filter)
            .populate('product', 'name sku')
            .populate('branch', 'name code')
            .sort({ createdAt: -1 })
            .limit(1000)
            .exec();
    }
    async lookup(serial) {
        const unit = await this.serialModel
            .findOne({ serial: (0, exports.normaliseSerial)(serial) })
            .populate('product', 'name sku brand salePrice')
            .populate('branch', 'name code')
            .populate('addedBy', 'name')
            .exec();
        if (!unit)
            throw new common_1.NotFoundException(`Serial "${serial}" not found`);
        return unit;
    }
    findOne(serial) {
        return this.serialModel.findOne({ serial: (0, exports.normaliseSerial)(serial) }).exec();
    }
    async remove(id) {
        const unit = await this.serialModel.findById(id).exec();
        if (!unit)
            throw new common_1.NotFoundException(`Serial ${id} not found`);
        if (unit.status === serial_schema_1.SerialStatus.Sold) {
            throw new common_1.BadRequestException(`"${unit.serial}" is sold (${unit.saleNo}); void that sale first`);
        }
        await unit.deleteOne();
    }
    async validateForSale(lines) {
        const products = await this.productModel
            .find({ _id: { $in: lines.map((l) => l.product) } })
            .select('trackSerial')
            .exec();
        const tracked = new Set(products.filter((p) => p.trackSerial).map((p) => p.id));
        const all = new Set();
        const perLine = lines.map((line) => {
            const serials = (line.serials ?? []).map(exports.normaliseSerial).filter(Boolean);
            const isTracked = tracked.has(String(line.product));
            if (!isTracked && serials.length) {
                throw new common_1.BadRequestException(`"${line.productName}" does not use serial numbers; remove them from this line`);
            }
            if (isTracked && serials.length !== line.quantity) {
                throw new common_1.BadRequestException(`"${line.productName}": scan ${line.quantity} serial number(s), one per piece (got ${serials.length})`);
            }
            for (const s of serials) {
                if (all.has(s)) {
                    throw new common_1.BadRequestException(`Serial "${s}" is scanned twice`);
                }
                all.add(s);
            }
            return serials;
        });
        if (!all.size)
            return perLine;
        const units = await this.serialModel
            .find({ serial: { $in: [...all] } })
            .exec();
        const bySerial = new Map(units.map((u) => [u.serial, u]));
        lines.forEach((line, i) => {
            for (const s of perLine[i]) {
                const u = bySerial.get(s);
                if (!u) {
                    throw new common_1.BadRequestException(`Serial "${s}" is not registered; add it first (Excel or POST /serials)`);
                }
                if (String(u.product) !== String(line.product)) {
                    throw new common_1.BadRequestException(`Serial "${s}" belongs to another product, not "${line.productName}"`);
                }
                if (u.status === serial_schema_1.SerialStatus.Sold) {
                    throw new common_1.BadRequestException(`Serial "${s}" is already sold (${u.saleNo})`);
                }
            }
        });
        return perLine;
    }
    async markSold(serials, sale) {
        const done = [];
        for (const serial of serials) {
            const res = await this.serialModel
                .updateOne({ serial, status: serial_schema_1.SerialStatus.InStock }, {
                $set: {
                    status: serial_schema_1.SerialStatus.Sold,
                    sale: sale._id,
                    saleNo: sale.saleNo,
                    branch: sale.branch,
                    soldAt: sale.date,
                    customerName: sale.customerName ?? null,
                    customerPhone: sale.customerPhone ?? null,
                },
            })
                .exec();
            if (res.modifiedCount === 0) {
                await this.releaseSerials(done);
                throw new common_1.ConflictException(`Serial "${serial}" was just sold on another counter`);
            }
            done.push(serial);
        }
    }
    async releaseSale(saleId) {
        await this.serialModel
            .updateMany({ sale: saleId }, { $set: this.inStockFields() })
            .exec();
    }
    async releaseSerials(serials) {
        if (!serials.length)
            return;
        await this.serialModel
            .updateMany({ serial: { $in: serials } }, { $set: this.inStockFields() })
            .exec();
    }
    inStockFields() {
        return {
            status: serial_schema_1.SerialStatus.InStock,
            sale: null,
            saleNo: null,
            soldAt: null,
            customerName: null,
            customerPhone: null,
        };
    }
};
exports.SerialsService = SerialsService;
exports.SerialsService = SerialsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(serial_schema_1.SerialUnit.name)),
    __param(1, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        branches_service_1.BranchesService])
], SerialsService);
//# sourceMappingURL=serials.service.js.map