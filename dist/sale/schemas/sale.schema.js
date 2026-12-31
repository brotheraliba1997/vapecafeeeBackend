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
exports.SaleSchema = exports.Sale = exports.FbrInfo = exports.FbrStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const line_item_schema_1 = require("../../common/schemas/line-item.schema");
var FbrStatus;
(function (FbrStatus) {
    FbrStatus["NotRequired"] = "not_required";
    FbrStatus["Pending"] = "pending";
    FbrStatus["Success"] = "success";
    FbrStatus["Failed"] = "failed";
})(FbrStatus || (exports.FbrStatus = FbrStatus = {}));
let FbrInfo = class FbrInfo {
    status;
    posId;
    usin;
    invoiceNumber;
    code;
    response;
    attempts;
    lastAttemptAt;
    reportedAt;
    payload;
};
exports.FbrInfo = FbrInfo;
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: FbrStatus, default: FbrStatus.NotRequired }),
    __metadata("design:type", String)
], FbrInfo.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], FbrInfo.prototype, "posId", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], FbrInfo.prototype, "usin", void 0);
__decorate([
    (0, mongoose_1.Prop)({ index: true }),
    __metadata("design:type", String)
], FbrInfo.prototype, "invoiceNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], FbrInfo.prototype, "code", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], FbrInfo.prototype, "response", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], FbrInfo.prototype, "attempts", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], FbrInfo.prototype, "lastAttemptAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], FbrInfo.prototype, "reportedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], FbrInfo.prototype, "payload", void 0);
exports.FbrInfo = FbrInfo = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], FbrInfo);
let Sale = class Sale {
    saleNo;
    branch;
    createdBy;
    customer;
    customerName;
    customerPhone;
    items;
    subtotal;
    itemDiscount;
    billDiscount;
    billOfferName;
    discount;
    fbrServiceFee;
    total;
    taxIncluded;
    paymentMethod;
    paymentMethodName;
    paymentKind;
    paymentReference;
    amountTendered;
    changeDue;
    date;
    note;
    fbr;
    fbrCredit;
    isVoid;
    voidedAt;
    voidedBy;
    voidReason;
};
exports.Sale = Sale;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Sale.prototype, "saleNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Sale.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Sale.prototype, "createdBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Customer', index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Sale.prototype, "customer", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true, default: 'Walk-in' }),
    __metadata("design:type", String)
], Sale.prototype, "customerName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Sale.prototype, "customerPhone", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [line_item_schema_1.LineItemSchema], required: true }),
    __metadata("design:type", Array)
], Sale.prototype, "items", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "subtotal", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "itemDiscount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "billDiscount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Sale.prototype, "billOfferName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "discount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "fbrServiceFee", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "total", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "taxIncluded", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'PaymentMethod' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Sale.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Sale.prototype, "paymentMethodName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ index: true }),
    __metadata("design:type", String)
], Sale.prototype, "paymentKind", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Sale.prototype, "paymentReference", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "amountTendered", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0 }),
    __metadata("design:type", Number)
], Sale.prototype, "changeDue", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Sale.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Sale.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_1.SchemaFactory.createForClass(FbrInfo), default: () => ({}) }),
    __metadata("design:type", FbrInfo)
], Sale.prototype, "fbr", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_1.SchemaFactory.createForClass(FbrInfo) }),
    __metadata("design:type", FbrInfo)
], Sale.prototype, "fbrCredit", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false, index: true }),
    __metadata("design:type", Boolean)
], Sale.prototype, "isVoid", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Sale.prototype, "voidedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Sale.prototype, "voidedBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Sale.prototype, "voidReason", void 0);
exports.Sale = Sale = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Sale);
exports.SaleSchema = mongoose_1.SchemaFactory.createForClass(Sale);
exports.SaleSchema.index({ date: -1 });
exports.SaleSchema.index({ 'fbr.status': 1 });
//# sourceMappingURL=sale.schema.js.map