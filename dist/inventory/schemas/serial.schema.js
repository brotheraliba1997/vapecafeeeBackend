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
exports.SerialUnitSchema = exports.SerialUnit = exports.SerialStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var SerialStatus;
(function (SerialStatus) {
    SerialStatus["InStock"] = "in_stock";
    SerialStatus["Sold"] = "sold";
})(SerialStatus || (exports.SerialStatus = SerialStatus = {}));
let SerialUnit = class SerialUnit {
    serial;
    product;
    branch;
    status;
    sale;
    saleNo;
    soldAt;
    customerName;
    customerPhone;
    note;
    addedBy;
};
exports.SerialUnit = SerialUnit;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true, uppercase: true }),
    __metadata("design:type", String)
], SerialUnit.prototype, "serial", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], SerialUnit.prototype, "product", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Branch', index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], SerialUnit.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: SerialStatus,
        default: SerialStatus.InStock,
        index: true,
    }),
    __metadata("design:type", String)
], SerialUnit.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Sale', index: true }),
    __metadata("design:type", Object)
], SerialUnit.prototype, "sale", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", Object)
], SerialUnit.prototype, "saleNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Object)
], SerialUnit.prototype, "soldAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", Object)
], SerialUnit.prototype, "customerName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String }),
    __metadata("design:type", Object)
], SerialUnit.prototype, "customerPhone", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], SerialUnit.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], SerialUnit.prototype, "addedBy", void 0);
exports.SerialUnit = SerialUnit = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], SerialUnit);
exports.SerialUnitSchema = mongoose_1.SchemaFactory.createForClass(SerialUnit);
//# sourceMappingURL=serial.schema.js.map