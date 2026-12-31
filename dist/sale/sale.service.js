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
exports.SaleService = exports.NOT_VOID = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const sale_schema_1 = require("./schemas/sale.schema");
const inventory_service_1 = require("../inventory/inventory.service");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const build_line_items_1 = require("../common/build-line-items");
const date_range_1 = require("../common/date-range");
const escape_regex_1 = require("../common/escape-regex");
const offers_service_1 = require("../offers/offers.service");
const payment_methods_service_1 = require("../payment-methods/payment-methods.service");
const payment_method_schema_1 = require("../payment-methods/payment-method.schema");
const customers_service_1 = require("../customers/customers.service");
const fbr_service_1 = require("../fbr/fbr.service");
const serials_service_1 = require("../inventory/serials.service");
exports.NOT_VOID = { isVoid: { $ne: true } };
let SaleService = class SaleService {
    saleModel;
    inventory;
    branches;
    counter;
    offers;
    paymentMethods;
    customers;
    fbr;
    serials;
    constructor(saleModel, inventory, branches, counter, offers, paymentMethods, customers, fbr, serials) {
        this.saleModel = saleModel;
        this.inventory = inventory;
        this.branches = branches;
        this.counter = counter;
        this.offers = offers;
        this.paymentMethods = paymentMethods;
        this.customers = customers;
        this.fbr = fbr;
        this.serials = serials;
    }
    async create(dto, branch, userId) {
        await this.branches.findActiveOrFail(branch);
        const { applyOffers = true, paymentMethod: methodId, customer: customerId, ...saleFields } = dto;
        const method = await this.paymentMethods.resolveForSale(methodId);
        if (method.requiresReference && !dto.paymentReference) {
            throw new common_1.BadRequestException(`"paymentReference" is required for ${method.name} (approval code / transaction id)`);
        }
        const { lines, subtotal, categories } = await (0, build_line_items_1.buildLineItems)(this.inventory, dto.items, 'salePrice');
        const lineSerials = await this.serials.validateForSale(lines.map((l, i) => ({ ...l, serials: dto.items[i].serials })));
        lines.forEach((l, i) => {
            if (lineSerials[i].length)
                l.serials = lineSerials[i];
        });
        const soldSerials = lineSerials.flat();
        let billDiscount = 0;
        let billOfferName;
        if (applyOffers) {
            const pricing = await this.offers.price(lines.map((l, i) => ({ ...l, category: categories[i] })));
            lines.forEach((line, i) => {
                const d = pricing.lineDiscounts[i];
                line.discount = d.amount;
                line.offerName = d.offerName;
                line.lineTotal = (0, build_line_items_1.round2)(line.unitPrice * line.quantity - d.amount);
            });
            billDiscount = pricing.billDiscount.amount;
            billOfferName = pricing.billDiscount.offerName;
        }
        const itemDiscount = (0, build_line_items_1.round2)(lines.reduce((s, l) => s + l.discount, 0));
        const afterOffers = (0, build_line_items_1.round2)(subtotal - itemDiscount - billDiscount);
        const discount = dto.discount ?? 0;
        if (discount > afterOffers) {
            throw new common_1.BadRequestException(`Discount cannot exceed the amount after offers (${afterOffers})`);
        }
        const goodsTotal = (0, build_line_items_1.round2)(afterOffers - discount);
        const saleNo = await this.counter.next('SAL');
        const date = dto.date ? new Date(dto.date) : new Date();
        const customer = await this.customers.checkForSale(customerId, method.kind, goodsTotal);
        const fbr = await this.fbr.prepare(branch, {
            saleNo,
            date,
            items: lines,
            billLevelDiscount: (0, build_line_items_1.round2)(billDiscount + discount),
            paymentMode: method.fbrPaymentMode,
            buyer: customer
                ? {
                    ntn: customer.ntn,
                    cnic: customer.cnic,
                    name: customer.name,
                    phone: customer.phone,
                }
                : { name: dto.customerName, phone: dto.customerPhone },
        });
        const fbrServiceFee = fbr.status === sale_schema_1.FbrStatus.NotRequired ? 0 : this.fbr.serviceFee;
        const total = (0, build_line_items_1.round2)(goodsTotal + fbrServiceFee);
        const taxIncluded = fbr.payload
            ? Number(fbr.payload.TotalTaxCharged ?? 0)
            : 0;
        let changeDue;
        if (dto.amountTendered != null) {
            if (method.kind !== payment_method_schema_1.PaymentKind.Cash) {
                throw new common_1.BadRequestException('"amountTendered" is only for cash sales');
            }
            if (dto.amountTendered < total) {
                throw new common_1.BadRequestException(`Cash given (${dto.amountTendered}) is less than the bill (${total})`);
            }
            changeDue = (0, build_line_items_1.round2)(dto.amountTendered - total);
        }
        await this.inventory.decreaseStock(branch, lines);
        const saleId = new mongoose_2.Types.ObjectId();
        const customerName = customer?.name ?? dto.customerName;
        const customerPhone = customer?.phone ?? dto.customerPhone;
        try {
            await this.serials.markSold(soldSerials, {
                _id: saleId,
                saleNo,
                branch,
                date,
                customerName,
                customerPhone,
            });
        }
        catch (err) {
            await this.inventory.increaseStock(branch, lines);
            throw err;
        }
        let sale;
        try {
            sale = await this.saleModel.create({
                _id: saleId,
                ...saleFields,
                date,
                branch,
                createdBy: userId,
                saleNo,
                customer: customer?._id,
                customerName,
                customerPhone,
                items: lines,
                subtotal,
                itemDiscount,
                billDiscount,
                billOfferName,
                discount,
                fbrServiceFee,
                total,
                taxIncluded,
                paymentMethod: method._id,
                paymentMethodName: method.name,
                paymentKind: method.kind,
                changeDue,
                fbr,
            });
        }
        catch (err) {
            await this.serials.releaseSale(saleId);
            await this.inventory.increaseStock(branch, lines);
            throw err;
        }
        if (fbr.status === sale_schema_1.FbrStatus.Pending) {
            await this.fbr.report(sale._id);
        }
        return this.findOne(sale.id, {});
    }
    findAll(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.includeVoid !== 'true')
            Object.assign(filter, exports.NOT_VOID);
        if (query.branch)
            filter.branch = query.branch;
        if (query.fbrStatus)
            filter['fbr.status'] = query.fbrStatus;
        if (query.customer) {
            filter.customerName = new RegExp((0, escape_regex_1.escapeRegex)(query.customer), 'i');
        }
        return this.saleModel
            .find(filter)
            .select('-fbr.payload -fbrCredit.payload')
            .populate('branch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1 })
            .exec();
    }
    async summary(query) {
        const match = {
            ...(0, date_range_1.dateRangeFilter)(query),
            ...exports.NOT_VOID,
        };
        if (query.branch)
            match.branch = new mongoose_2.Types.ObjectId(query.branch);
        const totals = {
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
            discount: {
                $sum: {
                    $add: [
                        { $ifNull: ['$itemDiscount', 0] },
                        { $ifNull: ['$billDiscount', 0] },
                        '$discount',
                    ],
                },
            },
            tax: { $sum: { $ifNull: ['$taxIncluded', 0] } },
            unitsSold: { $sum: { $sum: '$items.quantity' } },
        };
        const [result] = await this.saleModel
            .aggregate([
            { $match: match },
            {
                $facet: {
                    overall: [{ $group: { _id: null, ...totals } }],
                    byBranch: [
                        { $group: { _id: '$branch', ...totals } },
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
                        { $sort: { revenue: -1 } },
                    ],
                    byPayment: [
                        {
                            $group: {
                                _id: { $ifNull: ['$paymentMethodName', 'Cash'] },
                                count: { $sum: 1 },
                                amount: { $sum: '$total' },
                            },
                        },
                        { $project: { _id: 0, method: '$_id', count: 1, amount: 1 } },
                        { $sort: { amount: -1 } },
                    ],
                },
            },
        ])
            .exec();
        const empty = { count: 0, revenue: 0, discount: 0, tax: 0, unitsSold: 0 };
        const overall = result?.overall[0] ?? empty;
        delete overall._id;
        return {
            ...overall,
            byBranch: (result?.byBranch ?? []).map((b) => {
                const { _id, ...rest } = b;
                void _id;
                return rest;
            }),
            byPayment: result?.byPayment ?? [],
        };
    }
    async getOwned(id, scope) {
        const sale = await this.saleModel.findById(id).exec();
        if (!sale || (scope.branch && String(sale.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Sale ${id} not found`);
        }
        return sale;
    }
    async findOne(id, scope) {
        const sale = await this.getOwned(id, scope);
        await sale.populate([
            { path: 'branch', select: 'name code address phone' },
            { path: 'createdBy', select: 'name' },
            { path: 'voidedBy', select: 'name' },
        ]);
        return sale;
    }
    async update(id, dto, scope) {
        const sale = await this.getOwned(id, scope);
        if (sale.isVoid)
            throw new common_1.BadRequestException('This sale is void');
        sale.set(dto);
        await sale.save();
        return this.findOne(id, scope);
    }
    async void(id, scope, userId, reason) {
        const sale = await this.getOwned(id, scope);
        if (sale.isVoid)
            throw new common_1.BadRequestException('This sale is already void');
        await this.inventory.increaseStock(sale.branch, sale.items);
        await this.serials.releaseSale(sale._id);
        sale.isVoid = true;
        sale.voidedAt = new Date();
        sale.voidedBy = new mongoose_2.Types.ObjectId(userId);
        sale.voidReason = reason;
        const credit = this.fbr.creditNoteFor(sale);
        if (credit) {
            sale.fbrCredit = credit;
        }
        else if (sale.fbr?.status !== sale_schema_1.FbrStatus.Success) {
            sale.fbr.status = sale_schema_1.FbrStatus.NotRequired;
            sale.markModified('fbr');
        }
        await sale.save();
        if (credit)
            await this.fbr.report(sale._id, 'fbrCredit');
        return this.findOne(id, scope);
    }
};
exports.SaleService = SaleService;
exports.SaleService = SaleService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(sale_schema_1.Sale.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        inventory_service_1.InventoryService,
        branches_service_1.BranchesService,
        counter_service_1.CounterService,
        offers_service_1.OffersService,
        payment_methods_service_1.PaymentMethodsService,
        customers_service_1.CustomersService,
        fbr_service_1.FbrService,
        serials_service_1.SerialsService])
], SaleService);
//# sourceMappingURL=sale.service.js.map