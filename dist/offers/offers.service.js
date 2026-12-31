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
exports.OffersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const offer_schema_1 = require("./schemas/offer.schema");
const build_line_items_1 = require("../common/build-line-items");
let OffersService = class OffersService {
    offerModel;
    constructor(offerModel) {
        this.offerModel = offerModel;
    }
    create(dto) {
        validateOffer(dto);
        return this.offerModel.create(dto);
    }
    findAll(query) {
        const filter = query.active === 'true' ? activeFilter(new Date()) : {};
        if (query.scope)
            filter.scope = query.scope;
        return this.offerModel
            .find(filter)
            .populate('products', 'name sku')
            .populate('categories', 'name')
            .sort({ createdAt: -1 })
            .exec();
    }
    async findOne(id) {
        const offer = await this.offerModel
            .findById(id)
            .populate('products', 'name sku')
            .populate('categories', 'name')
            .exec();
        if (!offer)
            throw new common_1.NotFoundException(`Offer ${id} not found`);
        return offer;
    }
    async update(id, dto) {
        const offer = await this.offerModel.findById(id).exec();
        if (!offer)
            throw new common_1.NotFoundException(`Offer ${id} not found`);
        offer.set(dto);
        validateOffer(offer.toObject());
        await offer.save();
        return this.findOne(id);
    }
    async remove(id) {
        const res = await this.offerModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`Offer ${id} not found`);
    }
    async price(lines, at = new Date()) {
        const offers = await this.offerModel.find(activeFilter(at)).exec();
        const itemOffers = offers.filter((o) => o.scope !== offer_schema_1.OfferScope.Bill);
        const billOffers = offers.filter((o) => o.scope === offer_schema_1.OfferScope.Bill);
        const lineDiscounts = lines.map((line) => {
            let best = { amount: 0 };
            for (const offer of itemOffers) {
                if (!appliesTo(offer, line))
                    continue;
                const amount = lineDiscount(offer, line);
                if (amount > best.amount)
                    best = { amount, offerName: offer.name };
            }
            return best;
        });
        const afterItems = (0, build_line_items_1.round2)(lines.reduce((sum, l, i) => sum + l.unitPrice * l.quantity - lineDiscounts[i].amount, 0));
        let billDiscount = { amount: 0 };
        for (const offer of billOffers) {
            if (afterItems < (offer.minBillAmount ?? 0))
                continue;
            const amount = capped(offer, offer.discountType === offer_schema_1.DiscountType.Percentage
                ? (afterItems * offer.value) / 100
                : offer.value, afterItems);
            if (amount > billDiscount.amount) {
                billDiscount = { amount, offerName: offer.name };
            }
        }
        return { lineDiscounts, billDiscount };
    }
};
exports.OffersService = OffersService;
exports.OffersService = OffersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(offer_schema_1.Offer.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], OffersService);
function activeFilter(at) {
    return {
        isActive: true,
        $and: [
            { $or: [{ startDate: null }, { startDate: { $lte: at } }] },
            { $or: [{ endDate: null }, { endDate: { $gte: at } }] },
        ],
    };
}
function appliesTo(offer, line) {
    if (offer.scope === offer_schema_1.OfferScope.Product) {
        return offer.products.some((p) => p.equals(line.product));
    }
    return (!!line.category && offer.categories.some((c) => c.equals(line.category)));
}
function lineDiscount(offer, line) {
    const gross = line.unitPrice * line.quantity;
    const raw = offer.discountType === offer_schema_1.DiscountType.Percentage
        ? (gross * offer.value) / 100
        : offer.value * line.quantity;
    return capped(offer, raw, gross);
}
function capped(offer, amount, ceiling) {
    let result = Math.min(amount, ceiling);
    if (offer.maxDiscount != null)
        result = Math.min(result, offer.maxDiscount);
    return (0, build_line_items_1.round2)(result);
}
function validateOffer(o) {
    if (o.discountType === offer_schema_1.DiscountType.Percentage && o.value > 100) {
        throw new common_1.BadRequestException('A percentage discount cannot exceed 100');
    }
    if (o.scope === offer_schema_1.OfferScope.Product && !o.products?.length) {
        throw new common_1.BadRequestException('Pick at least one product for this offer');
    }
    if (o.scope === offer_schema_1.OfferScope.Category && !o.categories?.length) {
        throw new common_1.BadRequestException('Pick at least one category for this offer');
    }
    if (o.startDate && o.endDate && new Date(o.startDate) > new Date(o.endDate)) {
        throw new common_1.BadRequestException('startDate must be before endDate');
    }
}
//# sourceMappingURL=offers.service.js.map