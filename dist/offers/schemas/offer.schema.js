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
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfferSchema = exports.Offer = exports.DiscountType = exports.OfferScope = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var OfferScope;
(function (OfferScope) {
    OfferScope["Product"] = "product";
    OfferScope["Category"] = "category";
    OfferScope["Bill"] = "bill";
})(OfferScope || (exports.OfferScope = OfferScope = {}));
var DiscountType;
(function (DiscountType) {
    DiscountType["Percentage"] = "percentage";
    DiscountType["Fixed"] = "fixed";
})(DiscountType || (exports.DiscountType = DiscountType = {}));
let Offer = class Offer {
    name;
    description;
    scope;
    discountType;
    value;
    products;
    categories;
    minBillAmount;
    maxDiscount;
    startDate;
    endDate;
    isActive;
};
exports.Offer = Offer;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Offer.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Offer.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: OfferScope, required: true }),
    __metadata("design:type", String)
], Offer.prototype, "scope", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: DiscountType, required: true }),
    __metadata("design:type", String)
], Offer.prototype, "discountType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Offer.prototype, "value", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [{ type: mongoose_2.Schema.Types.ObjectId, ref: 'Product' }],
        default: [],
    }),
    __metadata("design:type", Array)
], Offer.prototype, "products", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [{ type: mongoose_2.Schema.Types.ObjectId, ref: 'Category' }],
        default: [],
    }),
    __metadata("design:type", Array)
], Offer.prototype, "categories", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Offer.prototype, "minBillAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0 }),
    __metadata("design:type", Number)
], Offer.prototype, "maxDiscount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Offer.prototype, "startDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Offer.prototype, "endDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Offer.prototype, "isActive", void 0);
exports.Offer = Offer = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Offer);
exports.OfferSchema = mongoose_1.SchemaFactory.createForClass(Offer);
//# sourceMappingURL=offer.schema.js.map