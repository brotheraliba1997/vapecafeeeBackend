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
exports.CreateDistributionDto = exports.SetShareModeDto = exports.UpdatePartnerEntryDto = exports.CreatePartnerEntryDto = exports.UpdatePartnershipDto = exports.CreatePartnershipDto = exports.UpdatePartnerDto = exports.CreatePartnerDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const class_validator_1 = require("class-validator");
const finance_schemas_1 = require("../../finance/schemas/finance.schemas");
const partner_schemas_1 = require("../schemas/partner.schemas");
class CreatePartnerDto {
    name;
    cnic;
    phone;
    isActive;
}
exports.CreatePartnerDto = CreatePartnerDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePartnerDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePartnerDto.prototype, "cnic", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePartnerDto.prototype, "phone", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreatePartnerDto.prototype, "isActive", void 0);
class UpdatePartnerDto extends (0, mapped_types_1.PartialType)(CreatePartnerDto) {
}
exports.UpdatePartnerDto = UpdatePartnerDto;
class CreatePartnershipDto {
    partner;
    branch;
    sharePercent;
}
exports.CreatePartnershipDto = CreatePartnershipDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreatePartnershipDto.prototype, "partner", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreatePartnershipDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreatePartnershipDto.prototype, "sharePercent", void 0);
class UpdatePartnershipDto {
    sharePercent;
    isActive;
}
exports.UpdatePartnershipDto = UpdatePartnershipDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], UpdatePartnershipDto.prototype, "sharePercent", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], UpdatePartnershipDto.prototype, "isActive", void 0);
class CreatePartnerEntryDto {
    partner;
    branch;
    type;
    amount;
    date;
    description;
    category;
    paymentMethod;
}
exports.CreatePartnerEntryDto = CreatePartnerEntryDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "partner", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsIn)([
        partner_schemas_1.PartnerEntryType.Investment,
        partner_schemas_1.PartnerEntryType.Withdrawal,
        partner_schemas_1.PartnerEntryType.Expense,
    ]),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], CreatePartnerEntryDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsIn)(Object.values(finance_schemas_1.PaymentMethod)),
    __metadata("design:type", String)
], CreatePartnerEntryDto.prototype, "paymentMethod", void 0);
class UpdatePartnerEntryDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(CreatePartnerEntryDto, [
    'partner',
    'branch',
    'type',
    'category',
    'paymentMethod',
])) {
}
exports.UpdatePartnerEntryDto = UpdatePartnerEntryDto;
class SetShareModeDto {
    branch;
    shareMode;
}
exports.SetShareModeDto = SetShareModeDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], SetShareModeDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsIn)([partner_schemas_1.ShareMode.Fixed, partner_schemas_1.ShareMode.Investment]),
    __metadata("design:type", String)
], SetShareModeDto.prototype, "shareMode", void 0);
class CreateDistributionDto {
    branch;
    fromDate;
    toDate;
    note;
}
exports.CreateDistributionDto = CreateDistributionDto;
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateDistributionDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateDistributionDto.prototype, "fromDate", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateDistributionDto.prototype, "toDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateDistributionDto.prototype, "note", void 0);
//# sourceMappingURL=partner.dto.js.map