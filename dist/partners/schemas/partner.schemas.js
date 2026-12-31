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
exports.BranchShareSettingSchema = exports.BranchShareSetting = exports.ProfitDistributionSchema = exports.ProfitDistribution = exports.ShareMode = exports.DistributionShare = exports.PartnerEntrySchema = exports.PartnerEntry = exports.CREDIT_TYPES = exports.PartnerEntryType = exports.PartnershipSchema = exports.Partnership = exports.PartnerSchema = exports.Partner = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Partner = class Partner {
    name;
    cnic;
    phone;
    isActive;
};
exports.Partner = Partner;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Partner.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Partner.prototype, "cnic", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Partner.prototype, "phone", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Partner.prototype, "isActive", void 0);
exports.Partner = Partner = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Partner);
exports.PartnerSchema = mongoose_1.SchemaFactory.createForClass(Partner);
let Partnership = class Partnership {
    partner;
    branch;
    sharePercent;
    isActive;
};
exports.Partnership = Partnership;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: Partner.name,
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Partnership.prototype, "partner", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Partnership.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, max: 100, default: 0 }),
    __metadata("design:type", Number)
], Partnership.prototype, "sharePercent", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Partnership.prototype, "isActive", void 0);
exports.Partnership = Partnership = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Partnership);
exports.PartnershipSchema = mongoose_1.SchemaFactory.createForClass(Partnership);
exports.PartnershipSchema.index({ partner: 1, branch: 1 }, { unique: true });
var PartnerEntryType;
(function (PartnerEntryType) {
    PartnerEntryType["Investment"] = "investment";
    PartnerEntryType["Withdrawal"] = "withdrawal";
    PartnerEntryType["Expense"] = "expense";
    PartnerEntryType["Profit"] = "profit";
    PartnerEntryType["Loss"] = "loss";
})(PartnerEntryType || (exports.PartnerEntryType = PartnerEntryType = {}));
exports.CREDIT_TYPES = [
    PartnerEntryType.Investment,
    PartnerEntryType.Expense,
    PartnerEntryType.Profit,
];
let PartnerEntry = class PartnerEntry {
    entryNo;
    partner;
    branch;
    type;
    amount;
    date;
    description;
    transaction;
    distribution;
    createdBy;
};
exports.PartnerEntry = PartnerEntry;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], PartnerEntry.prototype, "entryNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: Partner.name,
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], PartnerEntry.prototype, "partner", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], PartnerEntry.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PartnerEntryType, required: true }),
    __metadata("design:type", String)
], PartnerEntry.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0.01 }),
    __metadata("design:type", Number)
], PartnerEntry.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], PartnerEntry.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], PartnerEntry.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Transaction' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], PartnerEntry.prototype, "transaction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'ProfitDistribution' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], PartnerEntry.prototype, "distribution", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], PartnerEntry.prototype, "createdBy", void 0);
exports.PartnerEntry = PartnerEntry = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], PartnerEntry);
exports.PartnerEntrySchema = mongoose_1.SchemaFactory.createForClass(PartnerEntry);
let DistributionShare = class DistributionShare {
    partner;
    partnerName;
    sharePercent;
    capital;
    amount;
};
exports.DistributionShare = DistributionShare;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: Partner.name,
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DistributionShare.prototype, "partner", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DistributionShare.prototype, "partnerName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], DistributionShare.prototype, "sharePercent", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], DistributionShare.prototype, "capital", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], DistributionShare.prototype, "amount", void 0);
exports.DistributionShare = DistributionShare = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], DistributionShare);
var ShareMode;
(function (ShareMode) {
    ShareMode["Fixed"] = "fixed";
    ShareMode["Investment"] = "investment";
})(ShareMode || (exports.ShareMode = ShareMode = {}));
let ProfitDistribution = class ProfitDistribution {
    distributionNo;
    branch;
    fromDate;
    toDate;
    netProfit;
    shareMode;
    profitAndLoss;
    shares;
    note;
    createdBy;
};
exports.ProfitDistribution = ProfitDistribution;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], ProfitDistribution.prototype, "distributionNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ProfitDistribution.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], ProfitDistribution.prototype, "fromDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], ProfitDistribution.prototype, "toDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ProfitDistribution.prototype, "netProfit", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ShareMode, default: ShareMode.Fixed }),
    __metadata("design:type", String)
], ProfitDistribution.prototype, "shareMode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], ProfitDistribution.prototype, "profitAndLoss", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [mongoose_1.SchemaFactory.createForClass(DistributionShare)],
        default: [],
    }),
    __metadata("design:type", Array)
], ProfitDistribution.prototype, "shares", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], ProfitDistribution.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ProfitDistribution.prototype, "createdBy", void 0);
exports.ProfitDistribution = ProfitDistribution = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], ProfitDistribution);
exports.ProfitDistributionSchema = mongoose_1.SchemaFactory.createForClass(ProfitDistribution);
let BranchShareSetting = class BranchShareSetting {
    branch;
    shareMode;
};
exports.BranchShareSetting = BranchShareSetting;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        unique: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], BranchShareSetting.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ShareMode, default: ShareMode.Fixed }),
    __metadata("design:type", String)
], BranchShareSetting.prototype, "shareMode", void 0);
exports.BranchShareSetting = BranchShareSetting = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], BranchShareSetting);
exports.BranchShareSettingSchema = mongoose_1.SchemaFactory.createForClass(BranchShareSetting);
//# sourceMappingURL=partner.schemas.js.map