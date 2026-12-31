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
exports.PaymentMethodSchema = exports.PaymentMethod = exports.FBR_MODE_FOR_KIND = exports.PaymentKind = void 0;
const mongoose_1 = require("@nestjs/mongoose");
var PaymentKind;
(function (PaymentKind) {
    PaymentKind["Cash"] = "cash";
    PaymentKind["Card"] = "card";
    PaymentKind["Bank"] = "bank";
    PaymentKind["Wallet"] = "wallet";
    PaymentKind["Cheque"] = "cheque";
    PaymentKind["Credit"] = "credit";
    PaymentKind["Other"] = "other";
})(PaymentKind || (exports.PaymentKind = PaymentKind = {}));
exports.FBR_MODE_FOR_KIND = {
    [PaymentKind.Cash]: 1,
    [PaymentKind.Card]: 2,
    [PaymentKind.Bank]: 2,
    [PaymentKind.Wallet]: 2,
    [PaymentKind.Cheque]: 6,
    [PaymentKind.Credit]: 1,
    [PaymentKind.Other]: 1,
};
let PaymentMethod = class PaymentMethod {
    name;
    kind;
    fbrPaymentMode;
    requiresReference;
    accountDetails;
    sortOrder;
    isActive;
};
exports.PaymentMethod = PaymentMethod;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true }),
    __metadata("design:type", String)
], PaymentMethod.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PaymentKind, required: true }),
    __metadata("design:type", String)
], PaymentMethod.prototype, "kind", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1, max: 6 }),
    __metadata("design:type", Number)
], PaymentMethod.prototype, "fbrPaymentMode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], PaymentMethod.prototype, "requiresReference", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], PaymentMethod.prototype, "accountDetails", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], PaymentMethod.prototype, "sortOrder", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], PaymentMethod.prototype, "isActive", void 0);
exports.PaymentMethod = PaymentMethod = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], PaymentMethod);
exports.PaymentMethodSchema = mongoose_1.SchemaFactory.createForClass(PaymentMethod);
//# sourceMappingURL=payment-method.schema.js.map